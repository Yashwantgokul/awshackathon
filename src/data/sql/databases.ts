import type { SqlData, SqlDatabase, SqlTableDef } from '@/types/sql';

/**
 * The practice databases. Lessons and problems all use these three, so a student
 * meets the same students, orders and employees all the way through the quest.
 */

export const STUDENTS: SqlTableDef = {
  name: 'students',
  columns: [
    { name: 'id', type: 'INTEGER' },
    { name: 'name', type: 'TEXT' },
    { name: 'dept', type: 'TEXT' },
    { name: 'year', type: 'INTEGER' },
    { name: 'city', type: 'TEXT' },
    { name: 'cgpa', type: 'REAL' },
  ],
};

export const COURSES: SqlTableDef = {
  name: 'courses',
  columns: [
    { name: 'id', type: 'INTEGER' },
    { name: 'title', type: 'TEXT' },
    { name: 'dept', type: 'TEXT' },
    { name: 'credits', type: 'INTEGER' },
  ],
};

export const ENROLLMENTS: SqlTableDef = {
  name: 'enrollments',
  columns: [
    { name: 'student_id', type: 'INTEGER' },
    { name: 'course_id', type: 'INTEGER' },
    { name: 'marks', type: 'INTEGER' },
  ],
};

export const CUSTOMERS: SqlTableDef = {
  name: 'customers',
  columns: [
    { name: 'id', type: 'INTEGER' },
    { name: 'name', type: 'TEXT' },
    { name: 'city', type: 'TEXT' },
    { name: 'email', type: 'TEXT' },
  ],
};

export const ORDERS: SqlTableDef = {
  name: 'orders',
  columns: [
    { name: 'id', type: 'INTEGER' },
    { name: 'customer_id', type: 'INTEGER' },
    { name: 'order_date', type: 'TEXT' },
    { name: 'amount', type: 'REAL' },
    { name: 'status', type: 'TEXT' },
  ],
};

export const EMPLOYEES: SqlTableDef = {
  name: 'employees',
  columns: [
    { name: 'id', type: 'INTEGER' },
    { name: 'name', type: 'TEXT' },
    { name: 'dept', type: 'TEXT' },
    { name: 'salary', type: 'INTEGER' },
    { name: 'manager_id', type: 'INTEGER' },
  ],
};

export const COLLEGE_TABLES = [STUDENTS, COURSES, ENROLLMENTS];
export const SHOP_TABLES = [CUSTOMERS, ORDERS];
export const COMPANY_TABLES = [EMPLOYEES];

export const COLLEGE: SqlData = {
  students: [
    [1, 'Aarav', 'CSE', 4, 'Chennai', 8.9],
    [2, 'Diya', 'ECE', 3, 'Madurai', 9.2],
    [3, 'Kabir', 'CSE', 2, 'Coimbatore', 7.5],
    [4, 'Meera', 'MECH', 4, 'Chennai', 8.1],
    [5, 'Rohan', 'CSE', 3, 'Madurai', 9.2],
    [6, 'Ananya', 'ECE', 1, 'Chennai', 6.8],
    [7, 'Vikram', 'MECH', 2, null, 7.9],
    [8, 'Ishita', 'CSE', 1, 'Trichy', 8.4],
  ],
  courses: [
    [101, 'Databases', 'CSE', 4],
    [102, 'Networks', 'CSE', 3],
    [103, 'Circuits', 'ECE', 4],
    [104, 'Thermodynamics', 'MECH', 3],
    [105, 'Maths', 'GEN', 4],
  ],
  enrollments: [
    [1, 101, 92],
    [1, 102, 85],
    [1, 105, 78],
    [2, 103, 95],
    [2, 105, 88],
    [3, 101, 64],
    [3, 105, 71],
    [4, 104, 81],
    [5, 101, 92],
    [5, 102, 90],
    [6, 103, 58],
    [8, 101, 88],
    [8, 105, 94],
  ],
};

/** Ties, missing cities, a course nobody took and a student with no marks. */
export const COLLEGE_TRICKY: SqlData = {
  students: [
    [11, 'Zoya', 'CSE', 4, 'Madurai', 9.6],
    [12, 'Arjun', 'ECE', 4, 'Chennai', 9.6],
    [13, 'Bala', 'CSE', 3, null, 7.1],
    [14, 'Anu', 'CIVIL', 2, 'Salem', 8.0],
    [15, 'Chitra', 'CSE', 4, 'Chennai', 8.0],
    [16, 'Dev', 'MECH', 1, 'Madurai', 5.9],
    [17, 'Ayesha', 'ECE', 4, 'Trichy', 9.6],
    [18, 'Hari', 'CSE', 2, 'Chennai', 6.2],
    [19, 'Gopal', 'CIVIL', 3, 'Madurai', 7.1],
  ],
  courses: [
    [201, 'Databases', 'CSE', 4],
    [202, 'Signals', 'ECE', 4],
    [203, 'Surveying', 'CIVIL', 3],
    [204, 'Robotics', 'MECH', 3],
    [205, 'Ethics', 'GEN', 2],
  ],
  enrollments: [
    [11, 201, 99],
    [11, 205, 70],
    [12, 202, 99],
    [13, 201, 55],
    [14, 203, 77],
    [15, 201, 99],
    [15, 205, 91],
    [16, 204, 40],
    [17, 202, 83],
    [17, 205, 91],
    [19, 203, 77],
  ],
};

/** One department, one student, nothing in the usual cities. */
export const COLLEGE_SMALL: SqlData = {
  students: [[21, 'Nila', 'ECE', 2, 'Vellore', 7.7]],
  courses: [
    [301, 'Circuits', 'ECE', 4],
    [302, 'Maths', 'GEN', 4],
  ],
  enrollments: [[21, 301, 66]],
};

export const SHOP: SqlData = {
  customers: [
    [1, 'Priya', 'Chennai', 'priya@mail.com'],
    [2, 'Arjun', 'Bengaluru', 'arjun@mail.com'],
    [3, 'Sneha', 'Chennai', 'sneha@mail.com'],
    [4, 'Rahul', 'Pune', 'rahul@mail.com'],
    [5, 'Fatima', 'Hyderabad', 'fatima@mail.com'],
  ],
  orders: [
    [1, 1, '2026-01-05', 450, 'delivered'],
    [2, 2, '2026-01-09', 1200, 'delivered'],
    [3, 1, '2026-01-20', 300, 'cancelled'],
    [4, 3, '2026-02-02', 800, 'delivered'],
    [5, 2, '2026-02-14', 150, 'shipped'],
    [6, 4, '2026-02-14', 2200, 'delivered'],
    [7, 1, '2026-03-01', 700, 'shipped'],
    [8, 3, '2026-03-03', 90, 'delivered'],
  ],
};

export const SHOP_TRICKY: SqlData = {
  customers: [
    [1, 'Kiran', 'Kochi', 'kiran@mail.com'],
    [2, 'Asha', 'Kochi', 'asha@mail.com'],
    [3, 'Imran', 'Delhi', 'imran@mail.com'],
    [4, 'Bhavna', 'Delhi', 'kiran@mail.com'],
    [5, 'Tenzin', 'Shimla', 'tenzin@mail.com'],
    [6, 'Ravi', 'Kochi', 'ravi@mail.com'],
  ],
  orders: [
    [10, 1, '2026-04-01', 1000, 'delivered'],
    [11, 1, '2026-04-01', 1000, 'delivered'],
    [12, 2, '2026-04-11', 999.5, 'cancelled'],
    [13, 3, '2026-05-02', 5000, 'delivered'],
    [14, 3, '2026-05-02', 250, 'cancelled'],
    [15, 4, '2026-05-20', 75.25, 'shipped'],
    [16, 2, '2026-06-30', 1001, 'delivered'],
    [17, 6, '2026-06-30', 300, 'cancelled'],
  ],
};

export const SHOP_SMALL: SqlData = {
  customers: [
    [1, 'Meena', 'Madurai', 'meena@mail.com'],
    [2, 'Joel', 'Goa', 'joel@mail.com'],
  ],
  orders: [[1, 1, '2026-07-07', 500, 'shipped']],
};

export const COMPANY: SqlData = {
  employees: [
    [1, 'Lakshmi', 'Engineering', 180000, null],
    [2, 'Nikhil', 'Engineering', 120000, 1],
    [3, 'Zara', 'Engineering', 95000, 2],
    [4, 'Omar', 'Sales', 110000, 1],
    [5, 'Pooja', 'Sales', 70000, 4],
    [6, 'Sam', 'Sales', 72000, 4],
    [7, 'Tara', 'Engineering', 125000, 2],
  ],
};

export const COMPANY_TRICKY: SqlData = {
  employees: [
    [1, 'Ada', 'Research', 200000, null],
    [2, 'Bo', 'Research', 210000, 1],
    [3, 'Cy', 'Support', 60000, 1],
    [4, 'Di', 'Support', 60000, 3],
    [5, 'Ed', 'Research', 90000, 2],
    [6, 'Flo', 'Support', 65000, 3],
    [7, 'Gus', 'Ops', 80000, null],
  ],
};

export const COMPANY_SMALL: SqlData = {
  employees: [[1, 'Solo', 'Founders', 50000, null]],
};

/** The databases lessons check answers against. */
export const lessonDatabases: Record<string, SqlDatabase> = {
  college: { id: 'college', tables: COLLEGE_TABLES, data: COLLEGE },
  shop: { id: 'shop', tables: SHOP_TABLES, data: SHOP },
  company: { id: 'company', tables: COMPANY_TABLES, data: COMPANY },
};
