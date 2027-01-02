import redis 
import time

r = redis.Redis(decode_responses=True)

r.set("name","Abhishek",10)

print(r.get("name"))
time.sleep(11)
print(r.get("name"))