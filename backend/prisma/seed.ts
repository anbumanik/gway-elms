import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const managerPassword = await bcrypt.hash('manager123', 10);
  const employeePassword = await bcrypt.hash('employee123', 10);

  // Admin account (Login email & password for ADMIN role)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@elms.com' },
    update: {
      name: 'Admin User',
      password: adminPassword,
      phone: '9876543210',
      department: 'Administration',
      designation: 'HR Admin',
      role: 'ADMIN',
      isActive: true,
      isTemporaryPassword: false,
      tempPasswordExpires: null,
    },
    create: {
      name: 'Admin User',
      email: 'admin@elms.com',
      password: adminPassword,
      phone: '9876543210',
      department: 'Administration',
      designation: 'HR Admin',
      role: 'ADMIN',
      isActive: true,
      isTemporaryPassword: false,
      tempPasswordExpires: null,
    },
  });

  await prisma.user.upsert({
    where: { email: 'manager@elms.com' },
    update: {},
    create: {
      name: 'Manager User',
      email: 'manager@elms.com',
      password: managerPassword,
      phone: '9876543214',
      department: 'Development',
      designation: 'Engineering Manager',
      role: 'MANAGER',
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'employee@elms.com' },
    update: {},
    create: {
      name: 'Employee User',
      email: 'employee@elms.com',
      password: employeePassword,
      phone: '9876543215',
      department: 'Development',
      designation: 'Software Engineer',
      role: 'EMPLOYEE',
      isActive: true,
    },
  });

  const departments = [
    {
      departmentCode: 'DEPT-001',
      name: 'Development',
      description: 'Software engineering and product development',
      status: 'Active',
    },
    {
      departmentCode: 'DEPT-002',
      name: 'HR',
      description: 'Human resources and employee relations',
      status: 'Active',
    },
    {
      departmentCode: 'DEPT-003',
      name: 'Marketing',
      description: 'Brand marketing and growth campaigns',
      status: 'Active',
    },
    {
      departmentCode: 'DEPT-004',
      name: 'Finance',
      description: 'Accounting, payroll, and financial planning',
      status: 'Active',
    },
  ];

  for (const dept of departments) {
    await prisma.department.upsert({
      where: { name: dept.name },
      update: {},
      create: dept,
    });
  }

  const leaveTypes = [
    {
      name: 'Casual',
      maxDays: 12,
      description: 'Leave for personal work or urgent matters',
      status: 'Active',
    },
    {
      name: 'Sick',
      maxDays: 10,
      description: 'Medical leave for illness or health recovery',
      status: 'Active',
    },
    {
      name: 'Earned',
      maxDays: 15,
      description: 'Paid vacation leave earned by service duration',
      status: 'Active',
    },
    {
      name: 'Maternity',
      maxDays: 90,
      description: 'Maternity leave for expecting mothers',
      status: 'Active',
    },
  ];

  for (const leaveType of leaveTypes) {
    await prisma.leaveType.upsert({
      where: { name: leaveType.name },
      update: {},
      create: leaveType,
    });
  }

  console.log('Seed completed. Admin login:', {
    email: admin.email,
    role: admin.role,
  });
}

main()
  .catch((error: unknown) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
