const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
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
    description: "Toàn quyền quản trị hệ thống",
    isSystem: true,
    permissions: PERMISSIONS.map((p) => p.code),
  },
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

const USERS = [
  {
    email: "20225000@sis.hust.edu.vn",
    fullName: "Nguyễn Đăng Khoa",
    phone: "+84901000001",
    password: "Admin@2026",
    roles: ["super-admin"],
  },
  {
    email: "thanhvien1@sis.hust.edu.vn",
    fullName: "Trần Thị Thành Viên",
    phone: "+84901000002",
    password: "User@2026",
    roles: ["user-manager"],
  },
  {
    email: "auditor@sis.hust.edu.vn",
    fullName: "Lê Minh Kiểm Toán",
    phone: "+84901000003",
    password: "User@2026",
    roles: ["auditor"],
  },
  {
    email: "trogiang@sis.hust.edu.vn",
    fullName: "Phạm Hoàng Trợ Giảng",
    phone: "+84901000004",
    password: "User@2026",
    roles: ["tro-giang"],
  },
  {
    email: "an.nguyen@sis.hust.edu.vn",
    fullName: "Nguyễn Văn An",
    phone: "+84912345678",
    password: "User@2026",
    roles: ["member"],
  },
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
  await Promise.all([Permission.init(), Role.init(), User.init()]); // tạo unique index;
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
  console.log(`Đã tạo ${PERMISSIONS.length} quyền, ${roles.length} role, ${USERS.length} người dùng.`);
  await mongoose.disconnect();
})();
