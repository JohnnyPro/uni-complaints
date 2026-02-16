import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole, AccountStatus } from './user/user.entity';
import { Complaint, ComplaintStatus } from './complaint/complaint.entity';

const dataSource = new DataSource({
  type: 'better-sqlite3',
  database: process.env.DATABASE_PATH || 'data.db',
  entities: [User, Complaint],
  synchronize: true,
});

const SEED_USERS = [
  {
    email: 'admin@unicomplaints.com',
    name: 'System Admin',
    role: UserRole.admin,
    accountStatus: AccountStatus.approved,
  },
  {
    email: 'staff@unicomplaints.com',
    name: 'Jane Staff',
    role: UserRole.staff,
    accountStatus: AccountStatus.approved,
  },
  {
    email: 'student@unicomplaints.com',
    name: 'John Student',
    role: UserRole.student,
    accountStatus: AccountStatus.approved,
  },
  {
    email: 'director@unicomplaints.com',
    name: 'Mary Director',
    role: UserRole.complaint_director,
    accountStatus: AccountStatus.approved,
  },
];

const SEED_COMPLAINTS = [
  {
    subject: 'Library hours too short',
    description:
      'The library closes at 8pm which makes it difficult for students with evening classes to study. Please consider extending hours to at least 10pm on weekdays.',
    status: ComplaintStatus.open,
    userEmail: 'student@unicomplaints.com',
  },
  {
    subject: 'Broken water fountain in Science Building',
    description:
      'The water fountain on the 2nd floor of the Science Building has been broken for two weeks. This is the only fountain on that floor and it gets very crowded between classes.',
    status: ComplaintStatus.in_progress,
    userEmail: 'student@unicomplaints.com',
  },
  {
    subject: 'WiFi connectivity issues in dormitory',
    description:
      'The WiFi in Building C dormitory frequently disconnects, especially during evening hours. This affects our ability to complete online assignments and attend virtual office hours.',
    status: ComplaintStatus.resolved,
    userEmail: 'student@unicomplaints.com',
  },
  {
    subject: 'Parking lot lighting inadequate',
    description:
      'Several lights in Parking Lot D are out, making it unsafe to walk to cars after evening classes. This is a safety concern that needs immediate attention.',
    status: ComplaintStatus.closed,
    remark: 'All lights in Parking Lot D have been replaced and tested. Maintenance will conduct monthly inspections going forward.',
    userEmail: 'staff@unicomplaints.com',
  },
  {
    subject: 'Request for vending machines in Engineering Building',
    description:
      'There are no vending machines in the Engineering Building. Students and staff have to walk to the Student Center for snacks and drinks, which is inconvenient during long lab sessions.',
    status: ComplaintStatus.rejected,
    remark: 'After review, this request falls outside the scope of the complaints system. Please submit facility enhancement requests through the Campus Services portal.',
    userEmail: 'student@unicomplaints.com',
  },
];

async function seed() {
  await dataSource.initialize();
  const userRepo = dataSource.getRepository(User);
  const complaintRepo = dataSource.getRepository(Complaint);
  const hashedPassword = await bcrypt.hash('@Password1', 10);

  // Seed users
  const userMap: Record<string, User> = {};
  for (const userData of SEED_USERS) {
    let user = await userRepo.findOne({
      where: { email: userData.email },
    });
    if (!user) {
      user = userRepo.create({
        ...userData,
        password: hashedPassword,
      });
      await userRepo.save(user);
      console.log(`Created user: ${userData.email} (${userData.role})`);
    } else {
      console.log(`User already exists: ${userData.email}`);
    }
    userMap[userData.email] = user;
  }

  // Seed complaints
  const existingComplaints = await complaintRepo.count();
  if (existingComplaints === 0) {
    for (const complaintData of SEED_COMPLAINTS) {
      const user = userMap[complaintData.userEmail];
      if (!user) {
        console.log(`Skipping complaint: user ${complaintData.userEmail} not found`);
        continue;
      }

      const complaint = complaintRepo.create({
        subject: complaintData.subject,
        description: complaintData.description,
        status: complaintData.status,
        remark: complaintData.remark || null,
        createdById: user.id,
      });
      await complaintRepo.save(complaint);
      console.log(`Created complaint: "${complaintData.subject}" (${complaintData.status})`);
    }
  } else {
    console.log(`Complaints already exist (${existingComplaints} found), skipping complaint seed`);
  }

  await dataSource.destroy();
  console.log('Seed complete.');
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
