import os
import time
import json
from redis import Redis
from pymongo import MongoClient
from bson import ObjectId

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
            # BLPOP blocks connection until an item is available in 'tasks_queue' [cite: 6]
            # This is extremely efficient and prevents high CPU usage polling loops
            queue, task_id_bytes = redis_client.blpop("tasks_queue", timeout=5)
            
            if task_id_bytes:
                task_id = task_id_bytes.decode("utf-8")
                print(f"Processing Task ID: {task_id}", flush=True)
                
                # 1. Update task status to running [cite: 6]
                db.tasks.update_one(
                    {"_id": ObjectId(task_id)},
                    {"$set": {"status": "running", "logs": "Log: Worker picked up task. Processing started.\n"}}
                )
                
                # Fetch full task data
                task = db.tasks.find_one({"_id": ObjectId(task_id)})
                
                try:
                    # 2. Run processing operation 
                    result, process_log = process_task(task)
                    
                    # 3. Update status to Success [cite: 6, 7]
                    db.tasks.update_one(
                        {"_id": ObjectId(task_id)},
                        {
                            "$set": {
                                "status": "success",
                                "result": result,
                                "logs": f"Log: Running...\n{process_log}\nStatus: Execution Successful."
                            }
                        }
                    )
                except Exception as task_err:
                    # Update status to Failed if inner execution breaks [cite: 7]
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