cmake_minimum_required(VERSION 3.16)
project(AutonomousVehicleSimulator)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)

if(DEFINED ENV{SFML_ROOT} AND NOT DEFINED SFML_ROOT)
    set(SFML_ROOT "$ENV{SFML_ROOT}")
endif()

if(WIN32 AND NOT SFML_ROOT AND EXISTS "C:/SFML/SFML-2.6.1")
    set(SFML_ROOT "C:/SFML/SFML-2.6.1")
endif()

if(SFML_ROOT)
    list(APPEND CMAKE_PREFIX_PATH "${SFML_ROOT}")
    list(APPEND CMAKE_PREFIX_PATH "${SFML_ROOT}/lib/cmake/SFML")
endif()

find_package(SFML 2.6 COMPONENTS graphics window system REQUIRED)

add_executable(${PROJECT_NAME} main.cpp)

target_link_libraries(${PROJECT_NAME} sfml-graphics sfml-window sfml-system)
