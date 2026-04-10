import mysql.connector
from mysql.connector import Error

def test_connection(host, user, password, port=3306):
    config = {
        'host': host,
        'user': user,
        'password': password,
        'port': port,
        'connection_timeout': 5
    }
    print(f"Testing {user}@{host}:{port} with password '{password}'...", end=" ")
    try:
        conn = mysql.connector.connect(**config)
        print("SUCCESS!")
        conn.close()
        return True
    except Error as e:
        with open("connection_diagnostics.log", "a") as f:
            f.write(f"Failed {user}@{host}:{port} with '{password}': {e}\n")
        print(f"FAILED: {e}")
        return False

def run_diagnostics():
    hosts = ['127.0.0.1', 'localhost', '::1']
    users = ['root']
    passwords = ['', 'Ange@1312', 'root', 'admin', 'password']
    
    print("Starting Advanced Database Diagnostics...")
    print("-----------------------------------------")
    
    success = False
    for host in hosts:
        for user in users:
            for pwd in passwords:
                if test_connection(host, user, pwd):
                    success = True
                    print(f"\nFOUND WORKING CONFIGURATION!")
                    print(f"Host: {host}")
                    print(f"User: {user}")
                    print(f"Password: {pwd}")
                    return

    if not success:
        print("\nAll combinations failed.")

if __name__ == "__main__":
    run_diagnostics()
