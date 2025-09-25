import { MongoClient, ObjectId } from "mongodb";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const uri = process.env.MONGODB_URI || "mongodb://localhost:27017";
const dbName = "uirme_attendance";

async function seedDatabase() {
  const client = new MongoClient(uri);

  try {
    // Log the URI being used (mask password for security)
    console.log("[v0] Using MONGODB_URI:", uri.replace(/\/\/.*@/, "//<hidden>@"));
    
    // Connect to MongoDB
    await client.connect();
    console.log("[v0] Connected to MongoDB for seeding");

    const db = client.db(dbName);

    // Clear existing data
    console.log("[v0] Clearing existing data...");
    await db.collection("users").deleteMany({});
    await db.collection("schools").deleteMany({});
    await db.collection("groups").deleteMany({});
    await db.collection("students").deleteMany({});
    await db.collection("attendance").deleteMany({});
    console.log("[v0] Cleared existing data");

    // Verify collections are empty
    console.log("[v0] Verifying collections are empty:");
    console.log(`Schools count: ${await db.collection("schools").countDocuments()}`);
    console.log(`Users count: ${await db.collection("users").countDocuments()}`);
    console.log(`Groups count: ${await db.collection("groups").countDocuments()}`);
    console.log(`Students count: ${await db.collection("students").countDocuments()}`);
    console.log(`Attendance count: ${await db.collection("attendance").countDocuments()}`);

    // Create sample schools
    const schools = [
      {
        _id: new ObjectId(),
        name: "Школа-гимназия №1",
        bin: "123456789012",
        address: "ул. Абая, 123",
        city: "Алматы",
        district: "Алмалинский",
        region: "Алматы",
        coordinates: { lat: 43.222, lng: 76.8512 },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        name: "Средняя школа №25",
        bin: "987654321098",
        address: "пр. Достык, 456",
        city: "Алматы",
        district: "Медеуский",
        region: "Алматы",
        coordinates: { lat: 43.2567, lng: 76.9286 },
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const schoolResult = await db.collection("schools").insertMany(schools, { w: "majority" });
    console.log(`[v0] Inserted ${schoolResult.insertedCount} sample schools`);

    // Create sample users
    const hashedPassword = await bcrypt.hash("123456", 10);
    const users = [
      {
        _id: new ObjectId(),
        email: "admin@region.kz",
        password: hashedPassword,
        role: "regional_admin",
        firstName: "Айгуль",
        lastName: "Назарбаева",
        phone: "+7 701 123 4567",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        email: "admin@school1.kz",
        password: hashedPassword,
        role: "school_admin",
        firstName: "Марат",
        lastName: "Касымов",
        phone: "+7 702 234 5678",
        schoolId: schools[0]._id,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        email: "teacher@school1.kz",
        password: hashedPassword,
        role: "teacher",
        firstName: "Гульнара",
        lastName: "Абдуллаева",
        phone: "+7 703 345 6789",
        schoolId: schools[0]._id,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        email: "parent1@mail.kz",
        password: hashedPassword,
        role: "parent",
        firstName: "Асель",
        lastName: "Жумабекова",
        phone: "+7 704 456 7890",
        schoolId: schools[0]._id,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        email: "parent2@mail.kz",
        password: hashedPassword,
        role: "parent",
        firstName: "Ерлан",
        lastName: "Токтаров",
        phone: "+7 705 567 8901",
        schoolId: schools[0]._id,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const userResult = await db.collection("users").insertMany(users, { w: "majority" });
    console.log(`[v0] Inserted ${userResult.insertedCount} sample users`);

    // Create sample groups
    const teacherId = users.find((u) => u.role === "teacher")._id;
    const groups = [
      {
        _id: new ObjectId(),
        name: "Футбол (младшая группа)",
        type: "sports",
        description: "Футбольная секция для учеников 1-4 классов",
        schoolId: schools[0]._id,
        teacherId: teacherId,
        schedule: [
          { day: "monday", time: "15:00" },
          { day: "wednesday", time: "15:00" },
          { day: "friday", time: "15:00" },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        name: "Шахматный клуб",
        type: "club",
        description: "Развитие логического мышления через шахматы",
        schoolId: schools[0]._id,
        teacherId: teacherId,
        schedule: [
          { day: "tuesday", time: "16:00" },
          { day: "thursday", time: "16:00" },
        ],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const groupResult = await db.collection("groups").insertMany(groups, { w: "majority" });
    console.log(`[v0] Inserted ${groupResult.insertedCount} sample groups`);

    // Create sample students
    const parents = users.filter((u) => u.role === "parent");
    const students = [
      {
        _id: new ObjectId(),
        firstName: "Алия",
        lastName: "Жумабекова",
        parentId: parents[0]._id,
        schoolId: schools[0]._id,
        qrCode: "QR_ALIYA_" + Date.now(),
        qrCodeUpdatedAt: new Date(),
        groups: [groups[0]._id, groups[1]._id],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        firstName: "Данияр",
        lastName: "Токтаров",
        parentId: parents[1]._id,
        schoolId: schools[0]._id,
        qrCode: "QR_DANIYAR_" + Date.now(),
        qrCodeUpdatedAt: new Date(),
        groups: [groups[0]._id],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        _id: new ObjectId(),
        firstName: "Амина",
        lastName: "Токтарова",
        parentId: parents[1]._id,
        schoolId: schools[0]._id,
        qrCode: "QR_AMINA_" + Date.now(),
        qrCodeUpdatedAt: new Date(),
        groups: [groups[1]._id],
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    const studentResult = await db.collection("students").insertMany(students, { w: "majority" });
    console.log(`[v0] Inserted ${studentResult.insertedCount} sample students`);

    // Create sample attendance records
    const attendance = [];
    const today = new Date();

    // Generate attendance for the last 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);

      students.forEach((student) => {
        student.groups.forEach((groupId) => {
          // 80% attendance rate
          const isPresent = Math.random() > 0.2;
          const recordDate = new Date(date);
          recordDate.setHours(15, 0, 0, 0); // Set to 3 PM

          const record = {
            studentId: student._id,
            groupId: groupId,
            teacherId: teacherId,
            date: recordDate,
            status: isPresent ? "present" : "absent",
            createdAt: new Date(),
          };

          if (!isPresent) {
            record.absenceReason = "Болезнь";
          }

          if (isPresent) {
            record.location = { lat: 43.222, lng: 76.8512 };
            record.scannedAt = new Date(recordDate.getTime() + Math.random() * 3600000);
          }

          attendance.push(record);
        });
      });
    }

    const attendanceResult = await db.collection("attendance").insertMany(attendance, { w: "majority" });
    console.log(`[v0] Inserted ${attendanceResult.insertedCount} sample attendance records`);

    // Verify final counts
    console.log("\n[v0] Verifying inserted data:");
    console.log(`Schools count: ${await db.collection("schools").countDocuments()}`);
    console.log(`Users count: ${await db.collection("users").countDocuments()}`);
    console.log(`Groups count: ${await db.collection("groups").countDocuments()}`);
    console.log(`Students count: ${await db.collection("students").countDocuments()}`);
    console.log(`Attendance count: ${await db.collection("attendance").countDocuments()}`);

    console.log("\n=== БАЗА ДАННЫХ УСПЕШНО ЗАПОЛНЕНА ===");
    console.log("Тестовые аккаунты:");
    console.log("Региональный админ: admin@region.kz / 123456");
    console.log("Школьный админ: admin@school1.kz / 123456");
    console.log("Тренер: teacher@school1.kz / 123456");
    console.log("Родитель 1: parent1@mail.kz / 123456");
    console.log("Родитель 2: parent2@mail.kz / 123456");
    console.log("\nСоздано:");
    console.log(`- ${schoolResult.insertedCount} школ`);
    console.log(`- ${userResult.insertedCount} пользователей`);
    console.log(`- ${groupResult.insertedCount} групп/секций`);
    console.log(`- ${studentResult.insertedCount} учеников`);
    console.log(`- ${attendanceResult.insertedCount} записей посещаемости`);

  } catch (error) {
    console.error("[v0] Database seeding error:", error.message);
    console.error("[v0] Error stack:", error.stack);
    if (error.writeErrors) {
      console.error("[v0] Validation errors:");
      error.writeErrors.forEach((err, index) => {
        console.error(`Error ${index + 1}:`, err.err.errmsg);
      });
    }
    throw error; // Rethrow to ensure the script fails on error
  } finally {
    await client.close();
    console.log("[v0] MongoDB connection closed");
  }
}

seedDatabase().catch((err) => {
  console.error("[v0] Failed to seed database:", err.message);
  process.exit(1);
});