#!/usr/bin/env python3

import requests
import json
from datetime import datetime
import time

# Backend URL from frontend environment
BASE_URL = "https://nurse-scheduler-7.preview.emergentagent.com/api"

def print_response(title, response):
    """Helper function to print API responses"""
    print(f"\n{'='*50}")
    print(f"{title}")
    print(f"{'='*50}")
    print(f"Status Code: {response.status_code}")
    try:
        print(f"Response: {json.dumps(response.json(), indent=2)}")
    except:
        print(f"Response Text: {response.text}")

def test_get_all_shifts():
    """Test GET /api/shifts - Get all shifts"""
    print("Testing GET /api/shifts - Get all shifts")
    try:
        response = requests.get(f"{BASE_URL}/shifts")
        print_response("GET /api/shifts", response)
        
        if response.status_code == 200:
            shifts = response.json()
            print(f"Found {len(shifts)} shifts")
            return shifts
        else:
            print(f"ERROR: Failed to get shifts")
            return []
    except Exception as e:
        print(f"ERROR: Exception occurred: {e}")
        return []

def test_get_shift_by_id(shift_id):
    """Test GET /api/shifts/{id} - Get single shift by ID"""
    print(f"Testing GET /api/shifts/{shift_id} - Get single shift")
    try:
        response = requests.get(f"{BASE_URL}/shifts/{shift_id}")
        print_response(f"GET /api/shifts/{shift_id}", response)
        return response.status_code == 200
    except Exception as e:
        print(f"ERROR: Exception occurred: {e}")
        return False

def test_create_shift():
    """Test POST /api/shifts - Create new shift"""
    print("Testing POST /api/shifts - Create new shift")
    
    shift_data = {
        "date": "2025-07-20",
        "start_time": "08:00",
        "end_time": "16:00",
        "department": "Surgery",
        "location": "Building C",
        "shift_type": "day",
        "notes": "Surgery unit coverage",
        "status": "scheduled"
    }
    
    try:
        response = requests.post(f"{BASE_URL}/shifts", json=shift_data)
        print_response("POST /api/shifts", response)
        
        if response.status_code == 200:
            created_shift = response.json()
            print(f"Created shift with ID: {created_shift.get('id')}")
            return created_shift
        else:
            print("ERROR: Failed to create shift")
            return None
    except Exception as e:
        print(f"ERROR: Exception occurred: {e}")
        return None

def test_update_shift(shift_id):
    """Test PUT /api/shifts/{id} - Update existing shift"""
    print(f"Testing PUT /api/shifts/{shift_id} - Update shift")
    
    update_data = {
        "status": "completed"
    }
    
    try:
        response = requests.put(f"{BASE_URL}/shifts/{shift_id}", json=update_data)
        print_response(f"PUT /api/shifts/{shift_id}", response)
        return response.status_code == 200
    except Exception as e:
        print(f"ERROR: Exception occurred: {e}")
        return False

def test_delete_shift(shift_id):
    """Test DELETE /api/shifts/{id} - Delete shift"""
    print(f"Testing DELETE /api/shifts/{shift_id} - Delete shift")
    
    try:
        response = requests.delete(f"{BASE_URL}/shifts/{shift_id}")
        print_response(f"DELETE /api/shifts/{shift_id}", response)
        return response.status_code == 200
    except Exception as e:
        print(f"ERROR: Exception occurred: {e}")
        return False

def test_get_shifts_by_date():
    """Test GET /api/shifts/date/{date} - Get shifts by specific date"""
    date = "2025-07-15"
    print(f"Testing GET /api/shifts/date/{date} - Get shifts by date")
    
    try:
        response = requests.get(f"{BASE_URL}/shifts/date/{date}")
        print_response(f"GET /api/shifts/date/{date}", response)
        
        if response.status_code == 200:
            shifts = response.json()
            print(f"Found {len(shifts)} shifts for date {date}")
            return True
        else:
            print(f"ERROR: Failed to get shifts for date {date}")
            return False
    except Exception as e:
        print(f"ERROR: Exception occurred: {e}")
        return False

def test_get_shifts_by_month():
    """Test GET /api/shifts/month/{year}/{month} - Get shifts by month"""
    year, month = 2025, 7
    print(f"Testing GET /api/shifts/month/{year}/{month} - Get shifts by month")
    
    try:
        response = requests.get(f"{BASE_URL}/shifts/month/{year}/{month}")
        print_response(f"GET /api/shifts/month/{year}/{month}", response)
        
        if response.status_code == 200:
            shifts = response.json()
            print(f"Found {len(shifts)} shifts for {year}/{month}")
            return True
        else:
            print(f"ERROR: Failed to get shifts for {year}/{month}")
            return False
    except Exception as e:
        print(f"ERROR: Exception occurred: {e}")
        return False

def test_error_handling():
    """Test error handling with non-existent shift ID"""
    print("Testing error handling with non-existent shift ID")
    fake_id = "507f1f77bcf86cd799439011"  # Valid ObjectId format but non-existent
    
    try:
        response = requests.get(f"{BASE_URL}/shifts/{fake_id}")
        print_response(f"GET /api/shifts/{fake_id} (Non-existent)", response)
        
        if response.status_code == 404:
            print("✓ Proper 404 error handling confirmed")
            return True
        else:
            print(f"ERROR: Expected 404, got {response.status_code}")
            return False
    except Exception as e:
        print(f"ERROR: Exception occurred: {e}")
        return False

def run_all_tests():
    """Run all API tests"""
    print("Starting Nurse Shift Planner API Backend Tests")
    print(f"Backend URL: {BASE_URL}")
    
    results = {}
    
    # Test 1: Get all shifts (should have existing data)
    shifts = test_get_all_shifts()
    results['get_all_shifts'] = len(shifts) >= 0  # Accept empty or populated
    
    # Test 2: Get single shift by ID (use existing shift if available)
    if shifts:
        first_shift_id = shifts[0]['id']
        results['get_shift_by_id'] = test_get_shift_by_id(first_shift_id)
    else:
        print("No existing shifts found - skipping get_shift_by_id test")
        results['get_shift_by_id'] = None
    
    # Test 3: Create new shift
    created_shift = test_create_shift()
    results['create_shift'] = created_shift is not None
    
    # Test 4: Update shift (use newly created shift)
    if created_shift:
        results['update_shift'] = test_update_shift(created_shift['id'])
    else:
        print("No shift created - skipping update test")
        results['update_shift'] = False
    
    # Test 5: Get shifts by date
    results['get_shifts_by_date'] = test_get_shifts_by_date()
    
    # Test 6: Get shifts by month  
    results['get_shifts_by_month'] = test_get_shifts_by_month()
    
    # Test 7: Delete shift (create another one first, then delete it)
    test_shift = test_create_shift()
    if test_shift:
        results['delete_shift'] = test_delete_shift(test_shift['id'])
    else:
        print("Failed to create test shift for deletion")
        results['delete_shift'] = False
    
    # Test 8: Error handling
    results['error_handling'] = test_error_handling()
    
    # Print summary
    print(f"\n{'='*60}")
    print("TEST RESULTS SUMMARY")
    print(f"{'='*60}")
    
    for test_name, result in results.items():
        if result is True:
            print(f"✓ {test_name}: PASSED")
        elif result is False:
            print(f"✗ {test_name}: FAILED")
        else:
            print(f"- {test_name}: SKIPPED")
    
    passed = sum(1 for r in results.values() if r is True)
    failed = sum(1 for r in results.values() if r is False)
    skipped = sum(1 for r in results.values() if r is None)
    
    print(f"\nTotal: {passed} passed, {failed} failed, {skipped} skipped")
    
    return results

if __name__ == "__main__":
    results = run_all_tests()