import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding started...");

  // Clear existing data (in order of dependencies)
  await prisma.feedback.deleteMany();
  await prisma.complaintTimeline.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.notice.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();

  // 1. Create Default Users (without departments first to prevent circular reference, we'll update them)
  const salt = bcrypt.genSaltSync(10);

  const adminPassword = bcrypt.hashSync("admin123", salt);
  const directorPassword = bcrypt.hashSync("director123", salt);
  const hostelHeadPassword = bcrypt.hashSync("hostelhead123", salt);
  const hostelStaffPassword = bcrypt.hashSync("hostelstaff123", salt);
  const techHeadPassword = bcrypt.hashSync("techhead123", salt);
  const techStaffPassword = bcrypt.hashSync("techstaff123", salt);
  const studentPassword = bcrypt.hashSync("student123", salt);

  console.log("Creating default users...");

  const admin = await prisma.user.create({
    data: {
      name: "Super Admin",
      email: "admin@campusconnect.edu",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  const director = await prisma.user.create({
    data: {
      name: "Dr. Arvind Kumar (Director)",
      email: "director@campusconnect.edu",
      password: directorPassword,
      role: "DIRECTOR",
    },
  });

  const hostelHead = await prisma.user.create({
    data: {
      name: "Prof. Rajesh Sharma",
      email: "hostelhead@campusconnect.edu",
      password: hostelHeadPassword,
      role: "DEPT_HEAD",
    },
  });

  const hostelStaff = await prisma.user.create({
    data: {
      name: "Amit Patel (Hostel Warden)",
      email: "hostelstaff@campusconnect.edu",
      password: hostelStaffPassword,
      role: "DEPT_STAFF",
    },
  });

  const techHead = await prisma.user.create({
    data: {
      name: "Dr. Sunita Rao",
      email: "techhead@campusconnect.edu",
      password: techHeadPassword,
      role: "DEPT_HEAD",
    },
  });

  const techStaff = await prisma.user.create({
    data: {
      name: "Vikram Singh (Network Admin)",
      email: "techstaff@campusconnect.edu",
      password: techStaffPassword,
      role: "DEPT_STAFF",
    },
  });

  console.log("Creating departments...");

  // 2. Create Support/Administrative Departments
  const hostelDept = await prisma.department.create({
    data: {
      name: "Hostel",
      description: "Hostel rooms, cleanliness, food, and water complaints",
      headId: hostelHead.id,
      type: "SUPPORT",
      status: "ACTIVE",
    },
  });

  const techDept = await prisma.department.create({
    data: {
      name: "Technical Cell",
      description: "College Wi-Fi, lab equipment, portal and software issues",
      headId: techHead.id,
      type: "SUPPORT",
      status: "ACTIVE",
    },
  });

  const financeDept = await prisma.department.create({
    data: {
      name: "Finance",
      description: "Fee payments, receipts, scholarship disbursement",
      type: "SUPPORT",
      status: "ACTIVE",
    },
  });

  const libraryDept = await prisma.department.create({
    data: {
      name: "Library",
      description: "Book issues, fine payment, quiet zones, digital library",
      type: "SUPPORT",
      status: "ACTIVE",
    },
  });

  const transportDept = await prisma.department.create({
    data: {
      name: "Transport",
      description: "College bus routes, timings, and passes",
      type: "SUPPORT",
      status: "ACTIVE",
    },
  });

  const maintenanceDept = await prisma.department.create({
    data: {
      name: "Maintenance",
      description: "Electrical, plumbing, carpentry, air conditioning in buildings",
      type: "SUPPORT",
      status: "ACTIVE",
    },
  });

  // Create Academic Departments
  const csDept = await prisma.department.create({
    data: {
      name: "Computer Science & Engineering",
      description: "Academic Division of Computer Science & Engineering",
      type: "ACADEMIC",
      status: "ACTIVE",
    },
  });

  const eeDept = await prisma.department.create({
    data: {
      name: "Electrical Engineering",
      description: "Academic Division of Electrical Engineering",
      type: "ACADEMIC",
      status: "ACTIVE",
    },
  });

  const meDept = await prisma.department.create({
    data: {
      name: "Mechanical Engineering",
      description: "Academic Division of Mechanical Engineering",
      type: "ACADEMIC",
      status: "ACTIVE",
    },
  });

  const ceDept = await prisma.department.create({
    data: {
      name: "Civil Engineering",
      description: "Academic Division of Civil Engineering",
      type: "ACADEMIC",
      status: "ACTIVE",
    },
  });

  // 3. Update User Department Relations
  await prisma.user.update({
    where: { id: hostelHead.id },
    data: { departmentId: hostelDept.id },
  });

  await prisma.user.update({
    where: { id: hostelStaff.id },
    data: { departmentId: hostelDept.id },
  });

  await prisma.user.update({
    where: { id: techHead.id },
    data: { departmentId: techDept.id },
  });

  await prisma.user.update({
    where: { id: techStaff.id },
    data: { departmentId: techDept.id },
  });

  // 4. Create Students
  console.log("Creating students...");
  const student = await prisma.user.create({
    data: {
      name: "Aditya Verma",
      email: "student@campusconnect.edu",
      password: studentPassword,
      role: "STUDENT",
      rollNumber: "CS2026001",
      semester: "6th Semester",
      phone: "+91 98765 43210",
      departmentId: csDept.id, // Associated with academic CS dept
    },
  });

  // 5. Create some initial notices
  console.log("Creating default notices...");
  await prisma.notice.create({
    data: {
      title: "Introduction of New Online Grievance System",
      description: "We are pleased to launch the CampusConnect Grievance Management System. Students can now submit complaints online, track timelines, and provide feedback.",
      publishedById: director.id,
    },
  });

  await prisma.notice.create({
    data: {
      title: "Wi-Fi Maintenance in Library & Main Block",
      description: "The Technical Cell will perform network maintenance on Sunday between 10:00 AM and 2:00 PM. Expect brief internet outages.",
      publishedById: director.id,
    },
  });

  console.log("Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
