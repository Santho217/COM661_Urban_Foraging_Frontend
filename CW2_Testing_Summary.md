
# COM661 CW2 – Frontend Testing Summary

## Project: Urban Foraging Explorer

### 1. Introduction
This document summarises the testing completed for the Urban Foraging Explorer Angular frontend. The purpose of testing was to check the application's main features, confirm that the frontend communicates with the backend API, and identify any problems before submission.

### 2. Automated Testing

The Angular application was tested using its automated test suite.

**Result: 20 out of 20 tests passed.**

The tests covered the following application areas:

- App component and JWT login functionality
- Foraging API service
- Spot Manager component
- Harvest Calculator component

All 20 automated tests completed successfully during the recorded test run.

### 3. Manual Functionality Testing

Manual testing was also carried out using the Angular frontend, backend API and MongoDB database.

| Feature | Result |
|---------|--------|
| Create a foraging spot | Passed |
| Edit an existing foraging spot | Passed |
| Delete a foraging spot | Passed |

These checks helped confirm that the main CRUD operations worked through the application's frontend and backend integration.

### 4. Production Build

An Angular production build was also performed.

**Result:** Application bundle generation completed successfully.

A CSS budget warning was reported during the build. This was a styling-size warning rather than a reported application compilation failure.

### 5. Testing Outcome

The recorded results show that:

- All 20 automated tests passed.
- The manually tested create, edit and delete operations passed.
- The Angular production bundle was generated.
- The frontend's key tested components and services completed their automated checks successfully.

### 6. Conclusion

The testing provided evidence that the application's main tested functionality was working as expected. Automated tests were used alongside manual checks of the CRUD operations.

These results support the frontend's readiness for coursework submission, while the recorded CSS budget warning remains a minor build issue to be acknowledged.

---

COM661 – Full-Stack Strategies and Development  
Coursework 2 – Angular Frontend  
Project: Urban Foraging Explorer
