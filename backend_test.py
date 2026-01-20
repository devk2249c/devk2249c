import requests
import sys
import json
from datetime import datetime

class StoryWaveAPITester:
    def __init__(self, base_url="https://storywave-7.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                try:
                    response_data = response.json()
                    details = f"Status: {response.status_code}"
                except:
                    response_data = {}
                    details = f"Status: {response.status_code} (no JSON)"
            else:
                try:
                    error_data = response.json()
                    details = f"Expected {expected_status}, got {response.status_code}: {error_data.get('detail', 'Unknown error')}"
                except:
                    details = f"Expected {expected_status}, got {response.status_code}: {response.text[:100]}"
                response_data = {}

            self.log_test(name, success, details)
            return success, response_data

        except Exception as e:
            self.log_test(name, False, f"Request failed: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test basic health endpoints"""
        print("\n🔍 Testing Health Endpoints...")
        self.run_test("Health Check", "GET", "", 200)
        self.run_test("API Health", "GET", "health", 200)

    def test_authentication(self):
        """Test authentication flow"""
        print("\n🔍 Testing Authentication...")
        
        # Test signup with new user
        test_email = f"test_{datetime.now().strftime('%H%M%S')}@example.com"
        signup_data = {
            "email": test_email,
            "password": "test123456",
            "name": "Test User"
        }
        
        success, response = self.run_test("User Signup", "POST", "auth/signup", 200, signup_data)
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token obtained: {self.token[:20]}...")
        
        # Test login with existing test user
        login_data = {
            "email": "testwriter@example.com",
            "password": "test123456"
        }
        
        success, response = self.run_test("User Login", "POST", "auth/login", 200, login_data)
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Using existing test user token: {self.token[:20]}...")
        
        # Test get current user
        if self.token:
            self.run_test("Get Current User", "GET", "auth/me", 200)

    def test_story_operations(self):
        """Test story CRUD operations"""
        print("\n🔍 Testing Story Operations...")
        
        if not self.token:
            self.log_test("Story Operations", False, "No authentication token available")
            return
        
        # Create story
        story_data = {
            "title": "Test Chapter",
            "content": "This is a test story about a brave knight who walked through the dark forest. The wind howled as thunder rumbled in the distance.",
            "genre": "fantasy",
            "mood": "tense",
            "voice": "male"
        }
        
        success, story_response = self.run_test("Create Story", "POST", "stories", 200, story_data)
        story_id = None
        if success and 'id' in story_response:
            story_id = story_response['id']
            print(f"   Created story ID: {story_id}")
        
        # Get stories list
        self.run_test("Get Stories List", "GET", "stories", 200)
        
        # Get specific story
        if story_id:
            self.run_test("Get Story by ID", "GET", f"stories/{story_id}", 200)
            
            # Update story
            update_data = {"title": "Updated Test Chapter"}
            self.run_test("Update Story", "PUT", f"stories/{story_id}", 200, update_data)
            
            return story_id
        
        return None

    def test_audio_generation(self, story_id):
        """Test audio generation"""
        print("\n🔍 Testing Audio Generation...")
        
        if not story_id:
            self.log_test("Audio Generation", False, "No story ID available")
            return
        
        # Generate audio (this may take 10-15 seconds)
        audio_request = {"story_id": story_id}
        print("   Generating audio (this may take 10-15 seconds)...")
        
        success, response = self.run_test("Generate Audio", "POST", "generate-audio", 200, audio_request)
        
        if success and response.get('audio_url'):
            audio_url = response['audio_url']
            print(f"   Audio generated: {audio_url}")
            
            # Test audio file access
            audio_filename = audio_url.split('/')[-1]
            self.run_test("Access Audio File", "GET", f"audio/{audio_filename}", 200)
            
            return response.get('share_link')
        
        return None

    def test_shared_audio(self, share_link=None):
        """Test shared audio functionality"""
        print("\n🔍 Testing Shared Audio...")
        
        # Test with provided share link
        test_link = share_link or "d2588384"
        self.run_test("Get Shared Audio", "GET", f"share/{test_link}", 200)

    def test_file_upload(self):
        """Test file upload functionality"""
        print("\n🔍 Testing File Upload...")
        
        if not self.token:
            self.log_test("File Upload", False, "No authentication token available")
            return
        
        # Create a test text file
        test_content = "This is a test story content for file upload."
        
        try:
            # Test with requests files parameter
            url = f"{self.base_url}/api/upload-text"
            headers = {'Authorization': f'Bearer {self.token}'}
            files = {'file': ('test.txt', test_content, 'text/plain')}
            
            response = requests.post(url, files=files, headers=headers, timeout=30)
            success = response.status_code == 200
            
            if success:
                details = f"Status: {response.status_code}, Content length: {len(response.json().get('content', ''))}"
            else:
                details = f"Expected 200, got {response.status_code}: {response.text[:100]}"
            
            self.log_test("Upload Text File", success, details)
            
        except Exception as e:
            self.log_test("Upload Text File", False, f"Upload failed: {str(e)}")

    def test_usage_limits(self):
        """Test usage limit enforcement"""
        print("\n🔍 Testing Usage Limits...")
        
        if not self.token:
            self.log_test("Usage Limits", False, "No authentication token available")
            return
        
        # Get current user to check usage
        success, user_data = self.run_test("Check User Usage", "GET", "auth/me", 200)
        
        if success:
            daily_usage = user_data.get('daily_usage', 0)
            is_premium = user_data.get('is_premium', False)
            print(f"   Current usage: {daily_usage}, Premium: {is_premium}")
            
            if not is_premium and daily_usage >= 2:
                print("   User has reached daily limit, testing limit enforcement...")
                # This should fail for free users at limit
                audio_request = {"story_id": "test-id"}
                self.run_test("Usage Limit Enforcement", "POST", "generate-audio", 403, audio_request)

    def cleanup_test_story(self, story_id):
        """Clean up test story"""
        if story_id and self.token:
            print(f"\n🧹 Cleaning up test story: {story_id}")
            self.run_test("Delete Test Story", "DELETE", f"stories/{story_id}", 200)

    def run_all_tests(self):
        """Run complete test suite"""
        print("🚀 Starting StoryWave API Test Suite")
        print(f"Testing against: {self.base_url}")
        print("=" * 60)
        
        # Run tests in order
        self.test_health_check()
        self.test_authentication()
        
        story_id = self.test_story_operations()
        share_link = None
        
        if story_id:
            share_link = self.test_audio_generation(story_id)
        
        self.test_shared_audio(share_link)
        self.test_file_upload()
        self.test_usage_limits()
        
        # Cleanup
        if story_id:
            self.cleanup_test_story(story_id)
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("❌ Some tests failed!")
            failed_tests = [t for t in self.test_results if not t['success']]
            print("\nFailed tests:")
            for test in failed_tests:
                print(f"  - {test['test']}: {test['details']}")
            return 1

def main():
    tester = StoryWaveAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())