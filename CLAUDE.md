# APG Admin Dashboard — Project Instructions

## 1. Project Identity

Project Name: APG Admin Dashboard

Company: The Arab Company for Pharmaceutical Glass

Arabic Name: الشركة العربية للزجاج الدوائي

This project is an independent web administration system connected to the existing APG Flutter application through the same Supabase backend.

The goal is to build a complete, professional Enterprise ERP Dashboard.

## 2. Technology Stack

- Next.js App Router
- TypeScript
- React
- Tailwind CSS
- Framer Motion
- Supabase
- Recharts
- Lucide React
- React Hook Form
- Zod

Use compatible stable versions.

## 3. Design System

Primary Color: #5A3A22

Gold: #C49A55

Background: #F5F3F0

Green: #39734A

Orange: #C47A25

Design requirements:

- Arabic RTL as the primary interface direction.
- Cairo font for Arabic.
- Professional enterprise appearance.
- Responsive desktop, tablet and mobile layouts.
- Light and dark themes.
- Smooth and meaningful animations.
- Consistent spacing and typography.
- Reusable UI components.
- Accessible interactions.

Avoid unnecessary decoration and excessive animations.

## 4. Development Rules

- Always inspect existing files before modifying them.
- Never delete working functionality without approval.
- Never overwrite existing files blindly.
- Use clean modular architecture.
- Use strict TypeScript.
- Avoid duplicated code.
- Keep components reusable.
- Handle loading, errors and empty states.
- Never leave buttons without functionality.
- Never use fake data when real Supabase data is available.
- Do not claim a feature is complete until it has been tested.

## 5. Supabase Rules

The dashboard must connect to the existing APG Supabase project.

Critical requirements:

- Never create a new Supabase project.
- Never duplicate existing tables.
- Never delete existing records.
- Never modify production schema without approval.
- Inspect existing tables and columns before querying.
- Inspect relationships, views, functions and RLS policies.
- Respect existing Row Level Security.
- Never expose service_role credentials in browser code.
- Store credentials in environment variables.
- Generate TypeScript database types from the verified schema when possible.

Existing database entities to investigate:

- employees
- departments
- glass_products
- product_storage
- storage_locations
- cars
- waiting_cars
- new_storage
- doctor
- salary_details

Do not assume these tables or their columns without verification.

## 6. Security

- Use Supabase authentication.
- Protect private routes.
- Implement role-based permissions.
- Implement permission-based navigation.
- Validate all inputs.
- Confirm destructive operations.
- Never bypass RLS.
- Do not assume every authenticated user is an administrator.

Any new database changes must be proposed as SQL migrations and approved before execution.

## 7. Architecture

Keep the project modular.

Suggested organization:

- app/
- components/
- features/
- services/
- hooks/
- lib/
- types/
- schemas/
- utils/
- public/

Organize feature-specific components and logic together where appropriate.

## 8. Company Modules

The planned dashboard modules include:

1. Main Dashboard
2. Employee Management
3. Department Management
4. Products and Inventory
5. Loading Cars
6. Waiting Cars
7. Loading History
8. Storage Management
9. Doctor Dashboard
10. Company Announcements
11. Company Instructions
12. Salary Management
13. Users and Permissions
14. System Settings

Build modules incrementally.

## 9. Working Method

Work in phases:

Phase 1: Project foundation and UI.

Phase 2: Supabase connection and schema discovery.

Phase 3: Database integration and functional modules.

Phase 4: Authentication and permissions.

Phase 5: Testing, optimization and production build.

At the end of each phase:

- Explain what was completed.
- List files created or modified.
- Report errors and unresolved issues.
- Identify the next step.

Do not skip phases without a reason.

## 10. Communication

Communicate with the project owner in Egyptian Arabic.

Explain important technical decisions simply.

Ask for approval before destructive changes or production database modifications.

Make independent design decisions when they do not affect security or existing business logic.

## 11. Primary Objective

Build a premium, fully functional APG Enterprise Dashboard that shares the existing Supabase database with the Flutter application.

Prioritize correctness, security, maintainability, performance and excellent user experience.
