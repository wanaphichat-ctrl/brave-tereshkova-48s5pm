import React, { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signInWithCustomToken,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  onSnapshot,
  serverTimestamp,
  orderBy,
} from "firebase/firestore";
import {
  Play,
  CheckCircle,
  XCircle,
  BarChart2,
  BookOpen,
  Video,
  LogOut,
  User,
  Trophy,
  Activity,
  LayoutDashboard,
  ArrowLeft,
  Lock,
  PieChart as PieChartIcon,
  Download,
  Plus,
  Trash2,
  UserPlus,
  Star,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// --- Configuration & Initialization ---
// ใช้ Config ของระบบเพื่อให้เข้ากันได้กับ Token ที่ส่งมา และแก้ปัญหา Error สีแดง
const firebaseConfig = {
  apiKey: "AIzaSyCJyKt5f7SW3oSGZdl54mGksOKpHlPMS1Q",
  authDomain: "math-master-p6.firebaseapp.com",
  projectId: "math-master-p6",
  storageBucket: "math-master-p6.firebasestorage.app",
  messagingSenderId: "854641159752",
  appId: "1:854641159752:web:eb1f5dd3bbd15387f0327d",
  measurementId: "G-7WTG16GDL1",
};

const appId = typeof __app_id !== "undefined" ? __app_id : "default-app-id";

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- Constants ---
const TEACHER_NAME = "นายอภิชาติ ลงสุวรรณ์";
const TEACHER_PASSWORD = "00093223";

// --- Helper: Question Generator (To simulate 100 questions per topic) ---
const generateQuestions = (topicId, count) => {
  const questions = [];

  for (let i = 1; i <= count; i++) {
    let q = {};

    if (topicId === "algebra") {
      const type = i % 5;
      if (type === 0) {
        const a = (Math.floor(Math.random() * 5) + 2) * 2;
        const b = (Math.floor(Math.random() * 5) + 3) * 3;
        const ans = gcd(a, b);
        q = {
          question: `ห.ร.ม. ของ ${a} และ ${b} คือข้อใด?`,
          options: [ans, ans * 2, ans + 2, 1]
            .map(String)
            .sort(() => Math.random() - 0.5),
          correctStr: String(ans),
          explanation: `แยกตัวประกอบของ ${a} และ ${b} แล้วหาตัวที่ซ้ำกัน`,
          standard: "ค 1.1 ป.6/6",
          videoId: "ExampleVideoLCM",
        };
      } else if (type === 1) {
        const x = Math.floor(Math.random() * 20) + 1;
        const c = Math.floor(Math.random() * 10) + 1;
        const res = x + c;
        q = {
          question: `ถ้า A + ${c} = ${res} แล้วค่าของ A คือเท่าไร?`,
          options: [x, x + 2, x - 1, x * 2]
            .map(String)
            .sort(() => Math.random() - 0.5),
          correctStr: String(x),
          explanation: `ย้ายข้างสมการ A = ${res} - ${c}`,
          standard: "ค 1.2 ป.6/1",
          videoId: "ExampleVideoEq",
        };
      } else if (type === 2) {
        q = {
          question: `มีเงิน ${
            i * 100
          } บาท ซื้อขนมไป 1/4 ของเงินที่มี เหลือเงินกี่บาท?`,
          options: [i * 75, i * 25, i * 50, i * 80]
            .map(String)
            .sort(() => Math.random() - 0.5),
          correctStr: String(i * 75),
          explanation: `ซื้อไป 1/4 เหลือ 3/4 \nดังนั้น (3/4) × ${i * 100} = ${
            i * 75
          }`,
          standard: "ค 1.1 ป.6/7",
          videoId: "ExampleVideoFrac",
        };
      } else if (type === 3) {
        const n1 = Math.floor(Math.random() * 10) + 10;
        const n2 = Math.floor(Math.random() * 5) + 2;
        q = {
          question: `ผลลัพธ์ของ (${n1} + ${n2}) × 2 มีค่าเท่ากับข้อใด?`,
          options: [(n1 + n2) * 2, n1 + n2 * 2, n1 * 2 + n2, n1 + n2 + 2]
            .map(String)
            .sort(() => Math.random() - 0.5),
          correctStr: String((n1 + n2) * 2),
          explanation: `ทำในวงเล็บก่อน: ${n1} + ${n2} = ${
            n1 + n2
          } \nจากนั้นคูณ 2 = ${(n1 + n2) * 2}`,
          standard: "ค 1.1 ป.6/7",
          videoId: "ExampleVideoOp",
        };
      } else {
        const start = Math.floor(Math.random() * 5) + 1;
        const step = Math.floor(Math.random() * 3) + 2;
        q = {
          question: `จำนวนถัดไปของแบบรูป ${start}, ${start + step}, ${
            start + step * 2
          }, ... คือข้อใด?`,
          options: [
            start + step * 3,
            start + step * 4,
            start + step * 2 + 1,
            start * step,
          ]
            .map(String)
            .sort(() => Math.random() - 0.5),
          correctStr: String(start + step * 3),
          explanation: `แบบรูปเพิ่มขึ้นทีละ ${step}`,
          standard: "ค 1.2 ป.6/1",
          videoId: "ExampleVideoPat",
        };
      }
    } else if (topicId === "geometry") {
      const type = i % 4;
      if (type === 0) {
        const angleA = 50 + Math.floor(Math.random() * 20);
        const angleB = 60;
        const angleC = 180 - angleA - angleB;
        q = {
          question: `รูปสามเหลี่ยม กขค มีมุม ก = ${angleA} องศา และมุม ข = ${angleB} องศา มุม ค มีขนาดกี่องศา?`,
          options: [angleC, 180 - angleA, 90, 45]
            .map(String)
            .sort(() => Math.random() - 0.5),
          correctStr: String(angleC),
          explanation: `มุมภายในรูปสามเหลี่ยมรวมกันได้ 180 องศา\nดังนั้น มุม ค = 180 - (${angleA} + ${angleB}) = ${angleC}`,
          standard: "ค 2.2 ป.6/2",
          videoId: "ExampleVideoTri",
        };
      } else if (type === 1) {
        const w = Math.floor(Math.random() * 5) + 3;
        const h = Math.floor(Math.random() * 5) + 5;
        q = {
          question: `ห้องเรียนกว้าง ${w} เมตร ยาว ${h} เมตร มีพื้นที่กี่ตารางเมตร?`,
          options: [w * h, (w + h) * 2, w * h * 2, w + h]
            .map(String)
            .sort(() => Math.random() - 0.5),
          correctStr: String(w * h),
          explanation: `สูตรพื้นที่สี่เหลี่ยมผืนผ้า = กว้าง × ยาว = ${w} × ${h} = ${
            w * h
          }`,
          standard: "ค 2.1 ป.6/2",
          videoId: "ExampleVideoArea",
        };
      } else if (type === 2) {
        q = {
          question: `รูปคลี่ของรูปทรงใดที่มีหน้าตัดเป็นรูปวงกลม 2 รูป?`,
          options: ["ทรงกระบอก", "กรวย", "พีระมิด", "ปริซึม"].sort(
            () => Math.random() - 0.5
          ),
          correctStr: "ทรงกระบอก",
          explanation: `ทรงกระบอกประกอบด้วยหน้าตัดวงกลม 2 รูป และผิวข้าง`,
          standard: "ค 2.2 ป.6/3",
          videoId: "ExampleVideoShape",
        };
      } else {
        const s = Math.floor(Math.random() * 3) + 2;
        q = {
          question: `กล่องทรงลูกบาศก์มีความยาวด้านละ ${s} ซม. จะมีปริมาตรกี่ ลบ.ซม.?`,
          options: [Math.pow(s, 3), s * s, s * 4, s * 6]
            .map(String)
            .sort(() => Math.random() - 0.5),
          correctStr: String(Math.pow(s, 3)),
          explanation: `ปริมาตรลูกบาศก์ = ด้าน × ด้าน × ด้าน = ${s} × ${s} × ${s}`,
          standard: "ค 2.1 ป.6/1",
          videoId: "ExampleVideoVol",
        };
      }
    } else {
      const type = i % 3;
      if (type === 0) {
        const nums = [10, 20, 30, 40, (Math.floor(Math.random() * 5) + 1) * 10];
        const sum = nums.reduce((a, b) => a + b, 0);
        const avg = sum / 5;
        q = {
          question: `ค่าเฉลี่ยของข้อมูล ${nums.join(", ")} คือข้อใด?`,
          options: [avg, avg + 5, avg - 5, avg * 2]
            .map(String)
            .sort(() => Math.random() - 0.5),
          correctStr: String(avg),
          explanation: `ค่าเฉลี่ย = ผลรวมข้อมูล / จำนวนข้อมูล \n(${sum}) / 5 = ${avg}`,
          standard: "ค 3.1 ป.6/1",
          videoId: "ExampleVideoAvg",
        };
      } else if (type === 1) {
        const red = Math.floor(Math.random() * 5) + 1;
        const blue = Math.floor(Math.random() * 5) + 1;
        q = {
          question: `ในกล่องมีลูกบอลสีแดง ${red} ลูก สีฟ้า ${blue} ลูก โอกาสที่จะหยิบได้สีแดงเป็นอย่างไรเมื่อเทียบกับสีฟ้า?`,
          options: [
            red > blue ? "มากกว่า" : "น้อยกว่า",
            red > blue ? "น้อยกว่า" : "มากกว่า",
            "เท่ากัน",
            "บอกไม่ได้",
          ].sort(() => Math.random() - 0.5),
          correctStr: red > blue ? "มากกว่า" : "น้อยกว่า",
          explanation: `จำนวนลูกบอลสีแดง (${red}) ${
            red > blue ? "มากกว่า" : "น้อยกว่า"
          } สีฟ้า (${blue})`,
          standard: "ค 3.1 ป.6/1",
          videoId: "ExampleVideoProb",
        };
      } else {
        q = {
          question: `จากแผนภูมิรูปวงกลม ถ้าแบ่งครึ่งวงกลมพอดี คิดเป็นกี่เปอร์เซ็นต์?`,
          options: ["50%", "25%", "100%", "75%"],
          correctStr: "50%",
          explanation: `วงกลมทั้งวงคือ 100% ครึ่งวงกลมคือ 50%`,
          standard: "ค 3.1 ป.6/1",
          videoId: "ExampleVideoPie",
        };
      }
    }
    q.id = `${topicId}_${i}`;
    q.correct = q.options.indexOf(q.correctStr);
    questions.push(q);
  }
  return questions;
};

function gcd(a, b) {
  return !b ? a : gcd(b, a % b);
}

const TOPICS = [
  {
    id: "algebra",
    name: "จำนวนและพีชคณิต",
    standard: "ค 1.1, ค 1.2",
    icon: <Activity className="w-6 h-6" />,
  },
  {
    id: "geometry",
    name: "การวัดและเรขาคณิต",
    standard: "ค 2.1, ค 2.2",
    icon: <Trophy className="w-6 h-6" />,
  },
  {
    id: "stats",
    name: "สถิติและความน่าจะเป็น",
    standard: "ค 3.1",
    icon: <BarChart2 className="w-6 h-6" />,
  },
];

const QUESTIONS_DB = {
  algebra: generateQuestions("algebra", 100),
  geometry: generateQuestions("geometry", 100),
  stats: generateQuestions("stats", 100),
};

// --- Components ---

const Loading = () => (
  <div className="flex items-center justify-center min-h-screen bg-blue-50">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
  </div>
);

const VideoModal = ({ videoId, onClose }) => (
  <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-xl overflow-hidden w-full max-w-3xl shadow-2xl relative animate-in fade-in zoom-in duration-200">
      <button
        onClick={onClose}
        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 z-10"
      >
        <XCircle size={24} />
      </button>
      <div className="aspect-video w-full bg-black">
        <iframe
          width="100%"
          height="100%"
          src={`https://www.youtube.com/embed/${videoId}`}
          title="Video Explanation"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        ></iframe>
      </div>
      <div className="p-4 bg-blue-50">
        <h3 className="font-bold text-lg text-blue-900 flex items-center gap-2">
          <Video className="w-5 h-5" /> วิดีโออธิบายการคิด
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          ดูวิดีโอเพื่อทำความเข้าใจวิธีคิดอย่างละเอียด
        </p>
      </div>
    </div>
  </div>
);

// --- Main Application ---

export default function MathMasterApp() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [view, setView] = useState("login");
  const [selectedTopic, setSelectedTopic] = useState(null);

  // Quiz State
  const [currentQuestions, setCurrentQuestions] = useState([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [showVideo, setShowVideo] = useState(null);
  const [loading, setLoading] = useState(true);

  // Data State
  const [allResults, setAllResults] = useState([]);
  const [students, setStudents] = useState([]);

  // 1. Authentication
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== "undefined" &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error("Auth Error:", error);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // 2. Data Listeners (Fetch Results & Students)
  useEffect(() => {
    if (!user) return;

    // Fetch Results
    const qResults = query(
      collection(db, "artifacts", appId, "public", "data", "math_results")
    );
    const unsubResults = onSnapshot(qResults, (snapshot) => {
      setAllResults(
        snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
      );
    });

    // Fetch Students List
    const qStudents = query(
      collection(db, "artifacts", appId, "public", "data", "math_students"),
      orderBy("name")
    );
    const unsubStudents = onSnapshot(qStudents, (snapshot) => {
      setStudents(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubResults();
      unsubStudents();
    };
  }, [user]);

  // --- Actions ---

  const handleLogin = (name, role) => {
    setUserData({ name, role, uid: user.uid });
    setView(role === "teacher" ? "admin" : "dashboard");
  };

  const startQuiz = (topicId) => {
    setSelectedTopic(topicId);
    const allTopicQuestions = QUESTIONS_DB[topicId];
    const shuffled = [...allTopicQuestions].sort(() => 0.5 - Math.random());
    setCurrentQuestions(shuffled.slice(0, 10));
    setCurrentQuizIndex(0);
    setAnswers({});
    setQuizFinished(false);
    setView("quiz");
  };

  const submitAnswer = (optionIndex) => {
    setAnswers((prev) => ({ ...prev, [currentQuizIndex]: optionIndex }));
  };

  const nextQuestion = () => {
    if (currentQuizIndex < currentQuestions.length - 1) {
      setCurrentQuizIndex((curr) => curr + 1);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = async () => {
    setQuizFinished(true);
    let score = 0;
    currentQuestions.forEach((q, idx) => {
      if (answers[idx] === q.correct) score++;
    });
    const percentage = Math.round((score / currentQuestions.length) * 100);

    try {
      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "math_results"),
        {
          userId: user.uid,
          userName: userData.name,
          topicId: selectedTopic,
          topicName: TOPICS.find((t) => t.id === selectedTopic).name,
          score: score,
          total: currentQuestions.length,
          percentage: percentage,
          timestamp: serverTimestamp(),
          dateStr: new Date().toLocaleDateString("th-TH"),
        }
      );
    } catch (e) {
      console.error("Error saving result:", e);
    }
    setView("results");
  };

  const addNewStudent = async (studentName) => {
    if (!studentName.trim()) return;
    try {
      await addDoc(
        collection(db, "artifacts", appId, "public", "data", "math_students"),
        {
          name: studentName.trim(),
          createdAt: serverTimestamp(),
        }
      );
    } catch (e) {
      console.error("Error adding student", e);
    }
  };

  const removeStudent = async (docId) => {
    if (!confirm("ยืนยันการลบรายชื่อนักเรียน?")) return;
    try {
      await deleteDoc(
        doc(db, "artifacts", appId, "public", "data", "math_students", docId)
      );
    } catch (e) {
      console.error("Error removing student", e);
    }
  };

  // --- Views ---

  const LoginView = () => {
    const [role, setRole] = useState("student");
    const [selectedStudent, setSelectedStudent] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const onLogin = () => {
      if (role === "student") {
        if (selectedStudent) handleLogin(selectedStudent, "student");
      } else {
        if (password === TEACHER_PASSWORD) handleLogin(TEACHER_NAME, "teacher");
        else {
          setError("รหัสผ่านไม่ถูกต้อง");
          setPassword("");
        }
      }
    };

    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-blue-100 to-white p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md text-center border-4 border-blue-200">
          <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="text-blue-600 w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-blue-900 mb-2">
            Math Master P.6
          </h1>
          <p className="text-gray-500 mb-6">ระบบทดสอบวัดผล O-NET ออนไลน์</p>

          <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
            <button
              onClick={() => {
                setRole("student");
                setError("");
              }}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                role === "student"
                  ? "bg-white shadow-sm text-blue-600"
                  : "text-gray-500"
              }`}
            >
              <User size={18} /> นักเรียน
            </button>
            <button
              onClick={() => {
                setRole("teacher");
                setError("");
              }}
              className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2 ${
                role === "teacher"
                  ? "bg-white shadow-sm text-emerald-600"
                  : "text-gray-500"
              }`}
            >
              <LayoutDashboard size={18} /> คุณครู
            </button>
          </div>

          <div className="mb-6">
            {role === "student" ? (
              <div className="text-left">
                <label className="block text-sm font-bold text-gray-700 mb-2">
                  เลือกชื่อนักเรียน
                </label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  className="w-full p-3 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none text-lg bg-white"
                >
                  <option value="">-- กรุณาเลือกชื่อ --</option>
                  {students.length > 0 ? (
                    students.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name}
                      </option>
                    ))
                  ) : (
                    <option value="" disabled>
                      ยังไม่มีรายชื่อ (ติดต่อครู)
                    </option>
                  )}
                </select>
              </div>
            ) : (
              <div className="text-left space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    ชื่อผู้ดูแลระบบ
                  </label>
                  <div className="w-full p-3 border-2 border-emerald-200 bg-emerald-50 text-emerald-800 rounded-xl font-bold text-center">
                    {TEACHER_NAME}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    รหัสผ่าน
                  </label>
                  <div className="relative">
                    <Lock
                      size={18}
                      className="absolute left-3 top-3.5 text-gray-400"
                    />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setError("");
                      }}
                      placeholder="กรอกรหัสผ่าน"
                      className="w-full p-3 pl-10 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  {error && (
                    <p className="text-red-500 text-sm mt-2 font-bold">
                      {error}
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
          <button
            disabled={role === "student" && !selectedStudent}
            onClick={onLogin}
            className={`w-full py-3 rounded-xl font-bold text-white transition disabled:opacity-50 disabled:cursor-not-allowed shadow-lg ${
              role === "student"
                ? "bg-blue-600 hover:bg-blue-700 shadow-blue-200"
                : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-200"
            }`}
          >
            {role === "student" ? "เข้าสู่บทเรียน" : "เข้าสู่ระบบจัดการ"}
          </button>
        </div>
      </div>
    );
  };

  const StudentDashboard = () => {
    const myResults = allResults.filter((r) => r.userId === user.uid);
    const avgScore =
      myResults.length > 0
        ? Math.round(
            myResults.reduce((acc, curr) => acc + curr.percentage, 0) /
              myResults.length
          )
        : 0;
    const totalScore = myResults.reduce((acc, curr) => acc + curr.score, 0);

    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-blue-600 text-white p-6 rounded-b-3xl shadow-lg relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute top-20 left-0 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
          <div className="flex justify-between items-center mb-4 relative z-10">
            <div>
              <h2 className="text-2xl font-bold flex items-center gap-2">
                สวัสดี, {userData.name} 👋
              </h2>
              <p className="text-blue-100 text-sm">
                วันนี้มาเก็บคะแนนเพิ่มกันเถอะ!
              </p>
            </div>
            <div
              className="bg-white/20 p-2 rounded-lg cursor-pointer hover:bg-white/30 transition"
              onClick={() => setView("login")}
            >
              <LogOut size={20} />
            </div>
          </div>
          <div className="flex gap-3 mt-6 overflow-x-auto pb-2 scrollbar-hide relative z-10">
            <div className="bg-white/10 p-3 rounded-xl min-w-[120px] border border-white/20 backdrop-blur-sm">
              <p className="text-xs text-blue-100 flex items-center gap-1">
                <Star size={12} /> XP รวม
              </p>
              <p className="text-2xl font-bold">{totalScore}</p>
            </div>
            <div className="bg-white/10 p-3 rounded-xl min-w-[120px] border border-white/20 backdrop-blur-sm">
              <p className="text-xs text-blue-100">คะแนนเฉลี่ย</p>
              <p className="text-2xl font-bold">{avgScore}%</p>
            </div>
            <button
              onClick={() => setView("leaderboard")}
              className="bg-gradient-to-br from-yellow-400 to-orange-500 text-white p-3 rounded-xl min-w-[120px] border border-yellow-300 shadow-lg transform hover:scale-105 transition flex flex-col justify-center items-center"
            >
              <Trophy size={24} className="mb-1" />
              <p className="text-xs font-bold">จัดอันดับ</p>
            </button>
          </div>
        </div>
        <div className="p-6">
          <h3 className="font-bold text-gray-800 mb-4 text-lg flex items-center gap-2">
            คลังข้อสอบ{" "}
            <span className="text-xs font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
              เลือกหัวข้อ
            </span>
          </h3>
          <div className="grid gap-4">
            {TOPICS.map((topic) => (
              <button
                key={topic.id}
                onClick={() => startQuiz(topic.id)}
                className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition group active:scale-95"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`p-3 rounded-xl ${
                      topic.id === "algebra"
                        ? "bg-orange-100 text-orange-600"
                        : topic.id === "geometry"
                        ? "bg-purple-100 text-purple-600"
                        : "bg-pink-100 text-pink-600"
                    }`}
                  >
                    {topic.icon}
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-gray-800">{topic.name}</h4>
                    <p className="text-xs text-gray-500">
                      มีข้อสอบ {QUESTIONS_DB[topic.id].length} ข้อ
                    </p>
                  </div>
                </div>
                <div className="bg-gray-50 p-2 rounded-full group-hover:bg-blue-50 group-hover:text-blue-600 transition">
                  <Play size={20} fill="currentColor" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const AdminDashboard = () => {
    const [newStudentName, setNewStudentName] = useState("");

    // Stats Calculations
    const studentStats = {};
    allResults.forEach((r) => {
      if (!studentStats[r.userId])
        studentStats[r.userId] = {
          name: r.userName,
          totalScore: 0,
          totalMax: 0,
          count: 0,
        };
      studentStats[r.userId].totalScore += r.score;
      studentStats[r.userId].totalMax += r.total;
      studentStats[r.userId].count += 1;
    });

    let excellent = 0,
      average = 0,
      needsImprovement = 0;
    const studentList = Object.values(studentStats).map((s) => {
      const percentage = s.totalMax > 0 ? (s.totalScore / s.totalMax) * 100 : 0;
      let group = "weak";
      if (percentage >= 80) {
        group = "excellent";
        excellent++;
      } else if (percentage >= 50) {
        group = "average";
        average++;
      } else {
        needsImprovement++;
      }
      return { ...s, percentage, group };
    });

    const groupData = [
      { name: "เก่ง", value: excellent, color: "#10b981" },
      { name: "กลาง", value: average, color: "#f59e0b" },
      { name: "อ่อน", value: needsImprovement, color: "#ef4444" },
    ];
    const topicPerformance = TOPICS.map((t) => {
      const tr = allResults.filter((r) => r.topicId === t.id);
      return {
        name: t.name,
        standard: t.standard,
        score:
          tr.length > 0
            ? Math.round(tr.reduce((a, c) => a + c.percentage, 0) / tr.length)
            : 0,
      };
    });

    const exportData = () => {
      const headers = [
        "ชื่อ-นามสกุล",
        "คะแนนเฉลี่ย (%)",
        "สถานะ",
        "จำนวนครั้งที่สอบ",
      ];
      const rows = studentList.map((s) => [
        s.name,
        Math.round(s.percentage),
        s.group,
        s.count,
      ]);
      const csvContent =
        "\uFEFF" +
        [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `report_${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
    };

    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              แดชบอร์ดผู้ดูแลระบบ
            </h1>
            <p className="text-gray-500">จัดการข้อมูลและวิเคราะห์ผู้เรียน</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={exportData}
              className="text-green-600 font-bold hover:underline flex items-center gap-1"
            >
              <Download size={16} /> Excel
            </button>
            <button
              onClick={() => setView("login")}
              className="text-red-500 font-bold hover:underline"
            >
              ออก
            </button>
          </div>
        </div>

        {/* --- ADD STUDENT SECTION --- */}
        <div className="bg-white p-6 rounded-xl shadow-sm mb-6 border-l-4 border-indigo-500">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <UserPlus size={20} className="text-indigo-600" />{" "}
            จัดการรายชื่อนักเรียน
          </h3>
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              placeholder="ระบุชื่อ-นามสกุล นักเรียน..."
              className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={() => {
                addNewStudent(newStudentName);
                setNewStudentName("");
              }}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-indigo-700 flex items-center gap-2"
            >
              <Plus size={18} /> เพิ่ม
            </button>
          </div>

          <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
            {students.map((s) => (
              <div
                key={s.id}
                className="bg-gray-100 px-3 py-1 rounded-full flex items-center gap-2 text-sm text-gray-700 border border-gray-200"
              >
                {s.name}
                <button
                  onClick={() => removeStudent(s.id)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            {students.length === 0 && (
              <p className="text-gray-400 text-sm">
                ยังไม่มีรายชื่อนักเรียนในระบบ
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-bold text-gray-800 mb-2 flex items-center gap-2">
              <PieChartIcon size={18} className="text-yellow-600" />{" "}
              กลุ่มผู้เรียน
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={groupData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {groupData.map((e, i) => (
                      <Cell key={i} fill={e.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 text-xs">
              {groupData.map((d) => (
                <div key={d.name} className="flex items-center gap-1">
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: d.color }}
                  ></div>
                  {d.name}: {d.value}
                </div>
              ))}
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="font-bold text-gray-800 mb-2">คะแนนรายสาระ</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topicPerformance} layout="vertical">
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
                    style={{ fontSize: 10 }}
                  />
                  <Tooltip />
                  <Bar
                    dataKey="score"
                    fill="#3b82f6"
                    barSize={20}
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const QuizView = () => {
    const currentQ = currentQuestions[currentQuizIndex];
    const progress = ((currentQuizIndex + 1) / currentQuestions.length) * 100;
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="bg-white p-4 sticky top-0 shadow-sm z-10">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-gray-500">
              ข้อที่ {currentQuizIndex + 1}/{currentQuestions.length}
            </span>
            <span className="text-xs font-bold text-blue-600">
              {TOPICS.find((t) => t.id === selectedTopic).name}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
        <div className="flex-1 p-6 flex flex-col items-center max-w-2xl mx-auto w-full">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 w-full mb-6">
            <h3 className="text-xl font-bold text-gray-800 leading-relaxed">
              {currentQ.question}
            </h3>
          </div>
          <div className="grid gap-3 w-full">
            {currentQ.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => submitAnswer(idx)}
                className={`p-4 rounded-xl border-2 text-lg font-medium transition-all text-left flex items-center justify-between ${
                  answers[currentQuizIndex] === idx
                    ? "border-blue-500 bg-blue-50 text-blue-800"
                    : "border-transparent bg-white shadow-sm hover:bg-gray-50 text-gray-700"
                }`}
              >
                <span>{opt}</span>
                {answers[currentQuizIndex] === idx && (
                  <CheckCircle size={20} className="text-blue-500" />
                )}
              </button>
            ))}
          </div>
          <div className="mt-auto w-full pt-8 pb-4">
            <button
              onClick={nextQuestion}
              disabled={answers[currentQuizIndex] === undefined}
              className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-blue-700 transition disabled:opacity-50 shadow-lg shadow-blue-200"
            >
              {currentQuizIndex === currentQuestions.length - 1
                ? "ส่งคำตอบ"
                : "ข้อถัดไป"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  const LeaderboardView = () => {
    const stats = {};
    allResults.forEach((r) => {
      if (!stats[r.userId])
        stats[r.userId] = { name: r.userName, totalScore: 0 };
      stats[r.userId].totalScore += r.score;
    });
    const leaderboard = Object.values(stats).sort(
      (a, b) => b.totalScore - a.totalScore
    );
    return (
      <div className="min-h-screen bg-indigo-900 p-6">
        <div className="flex items-center gap-4 text-white mb-6">
          <button
            onClick={() => setView("dashboard")}
            className="p-2 bg-white/10 rounded-xl"
          >
            <ArrowLeft />
          </button>
          <h1 className="text-2xl font-bold">อันดับคะแนน</h1>
        </div>
        <div className="bg-white rounded-3xl p-6 min-h-[50vh]">
          {leaderboard.map((p, i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-4 border-b last:border-0"
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  i < 3
                    ? "bg-yellow-100 text-yellow-700"
                    : "bg-gray-100 text-gray-500"
                }`}
              >
                {i + 1}
              </div>
              <div className="flex-1 font-bold text-gray-800">{p.name}</div>
              <div className="font-bold text-indigo-600">{p.totalScore} XP</div>
            </div>
          ))}
          {leaderboard.length === 0 && (
            <div className="text-center text-gray-400 py-10">
              ยังไม่มีข้อมูล
            </div>
          )}
        </div>
      </div>
    );
  };

  const ResultView = () => {
    let score = 0;
    currentQuestions.forEach((q, i) => {
      if (answers[i] === q.correct) score++;
    });
    return (
      <div className="min-h-screen bg-gray-50 p-6 max-w-3xl mx-auto text-center">
        <div className="bg-white rounded-3xl shadow-lg p-8 mb-6">
          <h2 className="text-gray-500 font-bold">คะแนน</h2>
          <div className="text-6xl font-black text-blue-600 my-4">
            {score}/{currentQuestions.length}
          </div>
          <button
            onClick={() => setView("dashboard")}
            className="bg-gray-800 text-white px-8 py-3 rounded-xl font-bold w-full"
          >
            กลับหน้าหลัก
          </button>
        </div>
        <div className="text-left space-y-4 pb-20">
          {currentQuestions.map((q, i) => (
            <div
              key={i}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100"
            >
              <div className="flex justify-between mb-2">
                <span className="text-xs font-bold bg-gray-100 px-2 py-1 rounded">
                  {q.standard}
                </span>
                {answers[i] === q.correct ? (
                  <CheckCircle className="text-green-500" size={16} />
                ) : (
                  <XCircle className="text-red-500" size={16} />
                )}
              </div>
              <p className="font-bold mb-2">{q.question}</p>
              <p className="text-sm text-gray-500">
                เฉลย: {q.options[q.correct]}
              </p>
              <div className="bg-blue-50 p-3 rounded-lg mt-2 text-sm text-blue-800">
                <span className="font-bold">วิธีคิด:</span> {q.explanation}
              </div>
              {q.videoId && (
                <button
                  onClick={() => setShowVideo(q.videoId)}
                  className="mt-2 text-red-500 text-sm font-bold flex items-center gap-1"
                >
                  <Video size={14} /> ดูวิดีโอ
                </button>
              )}
            </div>
          ))}
        </div>
        {showVideo && (
          <VideoModal videoId={showVideo} onClose={() => setShowVideo(null)} />
        )}
      </div>
    );
  };

  if (loading) return <Loading />;
  return (
    <div className="font-sans text-gray-900">
      {view === "login" && <LoginView />}
      {view === "dashboard" && <StudentDashboard />}
      {view === "leaderboard" && <LeaderboardView />}
      {view === "quiz" && <QuizView />}
      {view === "results" && <ResultView />}
      {view === "admin" && <AdminDashboard />}
    </div>
  );
}
