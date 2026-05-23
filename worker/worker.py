import os
import time
import json
from redis import Redis # type: ignore
from pymongo import MongoClient # type: ignore
from bson import ObjectId # type: ignore

# Configurations from environment variables
REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/aitasks")

# Initialize connections
redis_client = Redis.from_url(REDIS_URL)
mongo_client = MongoClient(MONGO_URI)
db = mongo_client.get_default_database()

def process_task(task):
    operation = task.get("operation")
    text = task.get("inputText", "")
    
    if operation == "uppercase":
        return text.upper(), "Log: Successfully converted text to uppercase."
    elif operation == "lowercase":
        return text.lower(), "Log: Successfully converted text to lowercase."
    elif operation == "reverse":
        return text[::-1], "Log: Successfully reversed string."
    elif operation == "word_count":
        count = len(text.split())
        return str(count), f"Log: Calculated word count: {count} words."
    else:
        raise ValueError(f"Unknown operation: {operation}")
def main():
    print("Python Background Worker is active and waiting for tasks...", flush=True)
    
    while True:
        try:
            # 1. Capture the response as a single variable
            result = redis_client.blpop("tasks_queue", timeout=5)
            
            # 2. If result is None, it means the timeout hit because the queue is empty
            if result is None:
                # No tasks to process right now, loop back and wait again quietly
                continue
            
            # 3. If we got here, a task exists! Unpack safely
            queue, task_id_bytes = result
            
            if task_id_bytes:
                task_id = task_id_bytes.decode("utf-8")
                print(f"Processing Task ID: {task_id}", flush=True)
                
                # 1. Update task status to running
                db.tasks.update_one(
                    {"_id": ObjectId(task_id)},
                    {"$set": {"status": "running", "logs": "Log: Worker picked up task. Processing started.\n"}}
                )
                
                # Fetch full task data
                task = db.tasks.find_one({"_id": ObjectId(task_id)})
                
                try:
                    # 2. Run processing operation 
                    res, process_log = process_task(task)
                    
                    # 3. Update status to Success
                    db.tasks.update_one(
                        {"_id": ObjectId(task_id)},
                        {
                            "$set": {
                                "status": "success",
                                "result": res,
                                "logs": f"Log: Running...\n{process_log}\nStatus: Execution Successful."
                            }
                        }
                    )
                    print(f"Task {task_id} status updated to: running", flush=True) 
                except Exception as task_err:
                    # Update status to Failed if inner execution breaks
                    db.tasks.update_one(
                        {"_id": ObjectId(task_id)},
                        {
                            "$set": {
                                "status": "failed",
                                "logs": f"Log: Error encountered during execution: {str(task_err)}"
                            }
                        }
                    )
                    
        except Exception as e:
            print(f"Worker Error: {str(e)}. Retrying in 5 seconds...", flush=True)
            time.sleep(5)

if __name__ == "__main__":
    main()