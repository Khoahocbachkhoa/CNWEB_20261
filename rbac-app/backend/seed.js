require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Permission = require("./models/Permission");
const Role = require("./models/Role");
const User = require("./models/User");

const PERMISSIONS = [
  ["users:read", "Xem danh sách và chi tiết người dùng"],
  ["users:create", "Tạo người dùng"],
  ["users:update", "Sửa thông tin, khóa/mở khóa người dùng"],
  ["users:delete", "Xóa người dùng"],
  ["roles:read", "Xem role và quyền của role"],
  ["roles:create", "Tạo role"],
  ["roles:update", "Sửa role, thay bộ quyền của role"],
  ["roles:delete", "Xóa role"],
  ["roles:assign", "Gán / gỡ role cho người dùng"],
  ["permissions:read", "Xem danh mục quyền"],
].map(([code, description]) => ({
  code,
  resource: code.split(":")[0],
  action: code.split(":")[1],
  description,
}));

const ROLES = [
  {
    code: "super-admin",
    name: "Quản trị viên tối cao",
    isSystem: true,
    permissions: PERMISSIONS.map((p) => p.code),
  },
  // TODO: user-manager, auditor, member theo ma trận ở mục II.1.5
  {
    code: "user-manager",
    name: "Quản lý người dùng",
    description: "Quản lý người dùng và gán vai trò",
    isSystem: true,
    permissions: [
      "users:read",
      "users:create",
      "users:update",
      "roles:read",
      "roles:assign",
      "permissions:read",
    ],
  },
  {
    code: "auditor",
    name: "Kiểm toán viên",
    description: "Chỉ xem danh sách người dùng, vai trò và quyền",
    isSystem: true,
    permissions: ["users:read", "roles:read", "permissions:read"],
  },
  {
    code: "member",
    name: "Thành viên",
    description: "Người dùng thông thường",
    isSystem: true,
    permissions: [],
  },
  {
    code: "tro-giang",
    name: "Trợ giảng",
    description: "Hỗ trợ xem danh sách người dùng và vai trò",
    isSystem: false,
    permissions: ["users:read", "roles:read"],
  },
];

// TODO: dữ liệu THẬT theo yêu cầu "Dữ liệu tối thiểu" (mục 1.11)
const USERS = [
  {
    email: "Khoa.vd235354@sis.hust.edu.vn",
    fullName: "Vũ Đăng Khoa",
    phone: "+84968379198",
    password: "Admin@2026",
    roles: ["super-admin"],
  },
  // ...
  {
    email: "Ba.nx235267@sis.hust.edu.vn",
    fullName: "Nguyễn Xuân Ba",
    phone: "+84000000000",
    password: "User_Manager@2026",
    roles: ["user-manager"],
  },
  {
    email: "Cuong.bm235282@sis.hust.edu.vn",
    fullName: "Bùi Mạnh Cường",
    phone: "+849000000000",
    password: "Auditor@2026",
    roles: ["auditor"],
  },
  {
    email: "Huong.nt235343@sis.hust.edu.vn",
    fullName: "Nguyễn Thanh Hương",
    phone: "+84900000000",
    password: "Tro_giang@2026",
    roles: ["tro-giang"],
  },
  {
    email: "anh.nd235261@sis.hust.edu.vn",
    fullName: "Nguyễn Đức Anh",
    phone: "+84912345678",
    password: "Member@2026",
    roles: ["member"],
  },
  // Người dùng seed
  {
    email: "binh.tran@sis.hust.edu.vn",
    fullName: "Trần Văn Bình",
    phone: "+84912345679",
    password: "User@2026",
    roles: ["member"],
  },
  {
    email: "chi.pham@sis.hust.edu.vn",
    fullName: "Phạm Thị Chi",
    phone: "+84912345680",
    password: "User@2026",
    roles: ["member"],
  },
  {
    email: "dung.le@sis.hust.edu.vn",
    fullName: "Lê Quốc Dũng",
    phone: null,
    password: "User@2026",
    roles: ["member"],
  },
  {
    email: "ha.nguyen@sis.hust.edu.vn",
    fullName: "Nguyễn Thu Hà",
    phone: "+84912345681",
    password: "User@2026",
    roles: ["member"],
  },
  {
    email: "minh.vu@sis.hust.edu.vn",
    fullName: "Vũ Đức Minh",
    phone: "+84912345682",
    password: "User@2026",
    roles: ["member"],
  },
  {
    email: "trang.hoang@sis.hust.edu.vn",
    fullName: "Hoàng Thị Trang",
    phone: null,
    password: "User@2026",
    roles: ["member"],
  },
];

(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([
    Permission.deleteMany({}),
    Role.deleteMany({}),
    User.deleteMany({}),
  ]);
  await Promise.all([Permission.init(), Role.init(), User.init()]); // tạo unique
  index;
  await Permission.insertMany(PERMISSIONS);
  const roles = await Role.insertMany(ROLES);
  const roleId = Object.fromEntries(roles.map((r) => [r.code, r._id]));
  for (const u of USERS) {
    await User.create({
      email: u.email,
      fullName: u.fullName,
      phone: u.phone ?? null,
      passwordHash: await bcrypt.hash(u.password, 10),
      roles: u.roles.map((code) => roleId[code]),
    });
  }
  console.log(`Đã tạo ${PERMISSIONS.length} quyền, ${roles.length} role,
${USERS.length} người dùng.`);
  await mongoose.disconnect();
})();
