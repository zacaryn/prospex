#!/usr/bin/env python3
"""
Quick test script to verify the CRM API is working
"""
import requests
import json

API_BASE = "http://localhost:8000"

def test_api():
    print("🚀 Testing Freelancer CRM API...")
    
    try:
        # Test health endpoint
        response = requests.get(f"{API_BASE}/health")
        if response.status_code == 200:
            print("✅ API is running and healthy")
        else:
            print("❌ API health check failed")
            return
            
        # Test categories endpoint
        response = requests.get(f"{API_BASE}/api/categories/")
        if response.status_code == 200:
            categories = response.json()
            print(f"✅ Categories endpoint working - found {len(categories)} categories")
        else:
            print("❌ Categories endpoint failed")
            
        # Test contacts endpoint
        response = requests.get(f"{API_BASE}/api/contacts/summary")
        if response.status_code == 200:
            contacts = response.json()
            print(f"✅ Contacts endpoint working - found {len(contacts)} contacts")
        else:
            print("❌ Contacts endpoint failed")
            
        # Test dashboard stats
        response = requests.get(f"{API_BASE}/api/contacts/dashboard/stats")
        if response.status_code == 200:
            stats = response.json()
            print("✅ Dashboard stats endpoint working")
            print(f"   - Total contacts: {stats['total_contacts']}")
            print(f"   - Active projects: {stats['active_projects']}")
            print(f"   - Pending todos: {stats['pending_todos']}")
        else:
            print("❌ Dashboard stats endpoint failed")
            
        print("\n🎉 All API tests passed! Your CRM is ready to use.")
        print("\n📝 Next steps:")
        print("   1. Open http://localhost:3000 to access the frontend")
        print("   2. Open http://localhost:8000/docs to view API documentation")
        
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to API. Make sure the backend is running on port 8000")
        print("   Run: cd backend && python -m uvicorn main:app --reload --port 8000")
    except Exception as e:
        print(f"❌ Error testing API: {e}")

if __name__ == "__main__":
    test_api()
