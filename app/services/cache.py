import redis
import hashlib
import json


rds = redis.Redis(decode_responses= True)

def make_key(question):
    clean = question.strip().lower()
    return "answer:" + hashlib.sha256(clean.encode()).hexdigest()

def set_cache(key,value):
    hash_key = make_key(key)
    value_dumps = json.dumps(value)
    rds.set(hash_key,value_dumps,ex=300)


def get_cache(key):
    hash_key = make_key(key)
    value_dumps = rds.get(hash_key)
    if value_dumps is None:
        return None
    return json.loads(value_dumps)


def clear_cache():
    for key in rds.scan_iter("answer:*"):
        rds.delete(key)