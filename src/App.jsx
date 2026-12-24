import { useState, useEffect, useRef } from 'react';
import './App.css';
import { supabase } from './supabaseClient';
function StudentSidebar({ activePage, setPage, handleLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <button
        className="student-menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? '✕' : '☰'}
      </button>

      <aside className={`student-sidebar ${menuOpen ? 'mobile-open' : ''}`}>
        <h2 className="student-logo">
          Exam<span>Pro</span>
        </h2>

        <p className="student-menu-label">MENU</p>

        <button
          className={`student-nav ${activePage === 'student' ? 'active' : ''}`}
          onClick={() => setPage('student')}
        >
          🏠 Dashboard
        </button>

        <button
          className="student-nav"
          onClick={() => setPage('home')}
        >
          📚 Explore Exams
        </button>

        <button
          className={`student-nav ${activePage === 'history' ? 'active' : ''}`}
          onClick={() => {
            setPage('history');
          }}
        >
          📊 My Test History
        </button>

        <button
          className={`student-nav ${activePage === 'profile' ? 'active' : ''}`}
          onClick={() => setPage('profile')}
        >
          👤 My Profile
        </button>

        <div className="student-sidebar-bottom">
          <button
            className="student-nav logout-nav"
            onClick={handleLogout}
          >
            🚪 Logout
          </button>
        </div>
      </aside>
    </>
  );
}

function App() {
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
const [profileName, setProfileName] = useState('');
const [profileMessage, setProfileMessage] = useState('');
const [profileBusy, setProfileBusy] = useState(false);

const [adminStats, setAdminStats] = useState({
  tests: 0,
  questions: 0,
  students: 0
});

  // Page and Test States
  const [page, setPage] = useState('home');
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState({});
  const [time, setTime] = useState(600);
  const [marked, setMarked] = useState([]);

  // Supabase States
  const [connectionStatus, setConnectionStatus] = useState('Checking...');
  const [exams, setExams] = useState([]);
  const [loadingExams, setLoadingExams] = useState(true);
  const [examError, setExamError] = useState('');

  const [selectedExam, setSelectedExam] = useState(null);
  const [tests, setTests] = useState([]);
  const [loadingTests, setLoadingTests] = useState(false);
  const [testError, setTestError] = useState('');

  const [selectedTest, setSelectedTest] = useState(null);
  const [testSessionId, setTestSessionId] = useState(null);
  const [testQuestions, setTestQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionError, setQuestionError] = useState('');
  const [user, setUser] = useState(null);
const [isAdmin, setIsAdmin] = useState(false);
const [authLoading, setAuthLoading] = useState(true);

const [authMode, setAuthMode] = useState('login');
const [authEmail, setAuthEmail] = useState('');
const [authPassword, setAuthPassword] = useState('');
const [authMessage, setAuthMessage] = useState('');
const [authBusy, setAuthBusy] = useState(false);
const [resetPassword, setResetPassword] = useState(false);
const [isRecovery, setIsRecovery] = useState(false);
// Admin Dashboard States
const [adminTab, setAdminTab] = useState('dashboard');
const [adminExams, setAdminExams] = useState([]);
const [loadingAdminExams, setLoadingAdminExams] = useState(false);

// Admin Manage Tests States
const [adminTests, setAdminTests] = useState([]);
const [loadingAdminTests, setLoadingAdminTests] = useState(false);
// Admin Manage Students States
const [adminStudents, setAdminStudents] = useState([]);
const [loadingAdminStudents, setLoadingAdminStudents] = useState(false);
const [adminStudentMessage, setAdminStudentMessage] = useState('');
const [studentSearch, setStudentSearch] = useState('');
// Admin Test Attempts States
const [adminAttempts, setAdminAttempts] = useState([]);
const [loadingAdminAttempts, setLoadingAdminAttempts] = useState(false);
const [adminAttemptMessage, setAdminAttemptMessage] = useState('');
const [attemptSearch, setAttemptSearch] = useState('');
const [adminTestMessage, setAdminTestMessage] = useState('');

const [testForm, setTestForm] = useState({
  exam_id: '',
  title: '',
  duration_minutes: 10,
  total_questions: 10,
  marks_per_question: 2,
  negative_marks: 0.5,
  is_active: true
});
// Question Management States
const [questionForm, setQuestionForm] = useState({
  test_id: '',
  question_text: '',
  options: ['', '', '', ''],
  correct_option_index: 0,
  explanation: ''
});

const [adminQuestions, setAdminQuestions] = useState([]);
const [editingQuestionId, setEditingQuestionId] = useState(null);
const [adminQuestionMessage, setAdminQuestionMessage] = useState('');
const [loadingAdminQuestions, setLoadingAdminQuestions] = useState(false);
const [editingTestId, setEditingTestId] = useState(null);
const [testResult, setTestResult] = useState(null);
const [testHistory, setTestHistory] = useState([]);
const [historyLoading, setHistoryLoading] = useState(false);
const [historyError, setHistoryError] = useState('');
const [submissionBusy, setSubmissionBusy] = useState(false);
const submissionInProgress = useRef(false);

const [examForm, setExamForm] = useState({
  name: '',
  slug: '',
  description: '',
  is_active: true
});

const [editingExamId, setEditingExamId] = useState(null);
const [adminExamMessage, setAdminExamMessage] = useState('');

// Authentication and Admin Check
useEffect(() => {
  const checkAdmin = async (currentUser) => {
    setUser(currentUser);
    setIsAdmin(false);

    if (currentUser) {
      const { data, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', currentUser.id)
        .maybeSingle();

      if (error) {
        console.error('Admin Check Error:', error.message);
      }

      setIsAdmin(!!data);
    }

    setAuthLoading(false);
  };

  supabase.auth.getSession().then(({ data, error }) => {
    if (error) {
      console.error(error.message);
      setAuthLoading(false);
      return;
    }

    checkAdmin(data.session?.user || null);
  });

  const {
    data: { subscription }
  } = supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'PASSWORD_RECOVERY') {
    console.log('AUTH EVENT:', event);
    setIsRecovery(true);
    setPage('auth');
    setResetPassword(false);
    setAuthMessage('');
  }

  checkAdmin(session?.user || null);
});

  return () => subscription.unsubscribe();
}, []);

  // Check Supabase Connection
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const { error } = await supabase
          .from('exams')
          .select('id')
          .limit(1);

        if (error) throw error;

        setConnectionStatus('Connected Successfully!');
      } catch (error) {
        setConnectionStatus('Connection Failed: ' + error.message);
      }
    };

    checkConnection();
  }, []);

  // Fetch Active Exams
  useEffect(() => {
    const fetchExams = async () => {
      setLoadingExams(true);
      setExamError('');

      try {
        const { data, error } = await supabase
          .from('exams')
          .select('id, name, slug, description')
          .eq('is_active', true);

        if (error) throw error;

        setExams(data || []);
      } catch (error) {
        console.error('Exam Fetch Error:', error);
        setExamError(error.message);
      } finally {
        setLoadingExams(false);
      }
    };

    fetchExams();
  }, []);


// Open Exam and Fetch Available Tests
const openExamTests = async (exam) => {
  if (!exam) return;

  setSelectedExam(exam);
  setTests([]);
  setTestError('');
  setQuestionError('');
  setLoadingTests(true);
  setPage('tests');

  try {
    const { data, error } = await supabase
      .from('tests')
      .select('*')
      .eq('exam_id', exam.id)
      .eq('is_active', true)
      .order('created_at', { ascending: true });

    if (error) throw error;

    setTests(data || []);

  } catch (error) {
    console.error('Test Fetch Error:', error);
    setTestError(error.message);

  } finally {
    setLoadingTests(false);
  }
};


  // Fetch Secure Questions and Start Selected Test

const startTest = async (test) => {
  if (!test) return;

  setSelectedTest(test);
  setTestQuestions([]);
  setTestResult(null);
  setTestSessionId(null);
  setQuestionError('');
  setLoadingQuestions(true);

  submissionInProgress.current = false;
  setSubmissionBusy(false);

  try {
    // Create a secure test session
    console.time('Start Test API');
    const { data: sessionData, error: sessionError } =
      await supabase.functions.invoke('start-test', {
        body: {
          test_id: test.id
        }
      });
      console.timeEnd('Start Test API');

    if (sessionError) throw sessionError;

    if (!sessionData?.success || !sessionData?.session_id) {
      throw new Error('Test session create nahi ho paya.');
    }

    setTestSessionId(sessionData.session_id);

    // Fetch questions without correct answers
    const { data, error } = await supabase.rpc(
      'get_test_questions',
      {
        p_test_id: test.id
      }
    );

    if (error) throw error;

    if (!data || data.length === 0) {
      setQuestionError(
        'Is test ke liye abhi koi question available nahi hai.'
      );
      return;
    }

    const formattedQuestions = data.map((item) => {
      let options = item.options;

      if (typeof options === 'string') {
        try {
          options = JSON.parse(options);
        } catch {
          options = [];
        }
      }

      if (!Array.isArray(options)) {
        options = [];
      }

      return {
        id: item.id,
        question: item.question_text,
        options
      };
    });

    const validQuestions = formattedQuestions.filter(
      (question) =>
        question.id &&
        question.question &&
        question.options.length > 0
    );

    if (validQuestions.length === 0) {
      setQuestionError(
        'Questions ya options ka data sahi format mein nahi hai.'
      );
      return;
    }

    setTestQuestions(validQuestions);
    setCurrent(0);
    setSelected({});
    setMarked([]);

    const duration = Number(test.duration_minutes) || 10;
    setTime(duration * 60);

    setPage('instructions');

  } catch (error) {
    console.error('Start Test Error:', error);
    setQuestionError(error.message);
    setTestSessionId(null);
  } finally {
    setLoadingQuestions(false);
  }
};


 // Test Timer
useEffect(() => {
  if (page !== 'test' || submissionBusy) return;

  if (time <= 0) {
    submitTest(true);
    return;
  }

  const timer = setTimeout(() => {
    setTime((previousTime) => previousTime - 1);
  }, 1000);

  return () => clearTimeout(timer);
}, [page, time, submissionBusy]);

  // Format Timer
  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;

    return `${min}:${String(sec).padStart(2, '0')}`;
  };
  // Fetch Student Test History
const fetchTestHistory = async () => {
  if (!user?.id) return;

  setHistoryLoading(true);
  setHistoryError('');

  try {
    const { data, error } = await supabase
      .from('test_attempts')
      .select(`
        id,
        score,
        correct,
        wrong,
        attempted,
        unattempted,
        accuracy,
        total_questions,
        completed_at,
        tests(title)
      `)
      .eq('user_id', user.id)
      .order('completed_at', { ascending: false });

    if (error) throw error;

    setTestHistory(data || []);
  } catch (error) {
    console.error('Test History Error:', error);
    setHistoryError(error.message);
  } finally {
    setHistoryLoading(false);
  }
};
const totalAttempts = testHistory.length;

const averageScore = totalAttempts > 0
  ? (
      testHistory.reduce(
        (sum, item) => sum + Number(item.score || 0),
        0
      ) / totalAttempts
    ).toFixed(2)
  : 0;

const bestScore = totalAttempts > 0
  ? Math.max(...testHistory.map(item => Number(item.score || 0)))
  : 0;

const averageAccuracy = totalAttempts > 0
  ? (
      testHistory.reduce(
        (sum, item) => sum + Number(item.accuracy || 0),
        0
      ) / totalAttempts
    ).toFixed(2)
  : 0;
  // Secure Submit Test

const submitTest = async (autoSubmit = false) => {
  if (submissionInProgress.current) return;

  if (!autoSubmit) {
    const confirmed = window.confirm(
      'Are you sure you want to submit the test?'
    );

    if (!confirmed) return;
  }

  if (!testSessionId) {
    alert('Test session nahi mila. Please test dobara start karein.');
    return;
  }

  submissionInProgress.current = true;
  setSubmissionBusy(true);

  try {
    const answers = {};

    testQuestions.forEach((question, index) => {
      if (selected[index] !== undefined) {
        answers[question.id] = selected[index];
      }
    });

    // Submit through secure Edge Function
    const { data: response, error } =
      await supabase.functions.invoke('submit-test', {
        body: {
          session_id: testSessionId,
          answers
        }
      });

    if (error) throw error;

    if (!response?.success || !response?.result) {
      throw new Error(
        response?.error || 'Test submit nahi ho paya.'
      );
    }

    const data = response.result;

    // Save result only for logged-in students
    if (user?.id) {
      const { error: saveError } = await supabase
        .from('test_attempts')
        .insert({
          user_id: user.id,
          test_id: selectedTest.id,
          score: Number(data.score) || 0,
          correct: Number(data.correct) || 0,
          wrong: Number(data.wrong) || 0,
          attempted: Number(data.attempted) || 0,
          unattempted: Number(data.unattempted) || 0,
          accuracy: Number(data.accuracy) || 0,
          total_questions: testQuestions.length
        });

      if (saveError) throw saveError;

      await fetchTestHistory();
    }

    // Show result for guest and logged-in students
    setTestResult(data);
    setPage('result');

  } catch (error) {
    console.error('Test Submission Error:', error);
    alert('Test submit nahi hua: ' + error.message);
    submissionInProgress.current = false;

  } finally {
    setSubmissionBusy(false);
  }
};


  // Result Calculations - Server Side Result

const correct = Number(testResult?.correct) || 0;

const attempted = Number(testResult?.attempted) || 0;

const wrong = Number(testResult?.wrong) || 0;

const unattempted = Number(testResult?.unattempted) || 0;

const marksPerQuestion =
  Number(selectedTest?.marks_per_question) || 2;

const negativeMarks =
  Number(selectedTest?.negative_marks) || 0;

const score = Number(testResult?.score) || 0;

const maxMarks =
  testQuestions.length * marksPerQuestion;

const accuracy = Number(testResult?.accuracy) || 0;

  // Exam Icons
  const iconMap = {
    'ssc-cgl': '🎯',
    'ssc-chsl': '📚',
    'railway-group-d': '🚆',
    banking: '🏦',
    bpsc: '🏛️',
    upsc: '📖'
  };
// Send Password Reset Email
const handleForgotPassword = async (e) => {
  e.preventDefault();
  setAuthMessage('');

  if (!authEmail.trim()) {
    setAuthMessage('Please enter your registered email.');
    return;
  }

  setAuthBusy(true);

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(
      authEmail.trim(),
      {
        redirectTo: `${window.location.origin}/`
      }
    );

    if (error) throw error;

    setAuthMessage(
      'Password reset link has been sent. Please check your email.'
    );

  } catch (error) {
    setAuthMessage(error.message);
  } finally {
    setAuthBusy(false);
  }
};
// Update New Password
const handleUpdatePassword = async (e) => {
  e.preventDefault();
  setAuthMessage('');

  if (authPassword.length < 6) {
    setAuthMessage('Password must be at least 6 characters.');
    return;
  }

  setAuthBusy(true);

  try {
    const { error } = await supabase.auth.updateUser({
      password: authPassword
    });

    if (error) throw error;

    setAuthPassword('');
    setIsRecovery(false);
    setResetPassword(false);
    setAuthMode('login');

    await supabase.auth.signOut();

    setAuthMessage('Password updated successfully. Please login with your new password.');

  } catch (error) {
    setAuthMessage(error.message);
  } finally {
    setAuthBusy(false);
  }
};
    
  // Login and Signup Function
  const handleAuth = async (e) => {
    e.preventDefault();

    setAuthBusy(true);
    setAuthMessage('');

    try {
      if (authMode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: authEmail,
          password: authPassword
        });

        if (error) throw error;

        setAuthMessage(
          data.session
            ? 'Account created successfully!'
            : 'Account created! Please verify your email, then login.'
        );

      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: authEmail,
          password: authPassword
        });

        if (error) throw error;

        const { data: adminData, error: adminError } = await supabase
          .from('admin_users')
          .select('user_id')
          .eq('user_id', data.user.id)
          .maybeSingle();

        if (adminError) throw adminError;

        setIsAdmin(!!adminData);
        setAuthMessage('Login successful!');

        setPage(adminData ? 'admin' : 'student');
      }

    } catch (error) {
      setAuthMessage(error.message);
    } finally {
      setAuthBusy(false);
    }
  };


  // Logout Function
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Logout Error:', error.message);
      return;
    }

    setPage('home');
  };
// Fetch Exams for Admin
const fetchAdminExams = async () => {
  setLoadingAdminExams(true);
  setAdminExamMessage('');

  try {
    const { data, error } = await supabase
      .from('exams')
      .select('*')
      .order('name', { ascending: true });

    if (error) throw error;

    setAdminExams(data || []);
  } catch (error) {
    setAdminExamMessage(error.message);
  } finally {
    setLoadingAdminExams(false);
  }
};
// Fetch All Tests for Admin
const fetchAdminTests = async () => {
  setLoadingAdminTests(true);
  setAdminTestMessage('');

  try {
    const { data, error } = await supabase
      .from('tests')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    setAdminTests(data || []);

  } catch (error) {
    console.error('Admin Test Fetch Error:', error);
    setAdminTestMessage(error.message);

  } finally {
    setLoadingAdminTests(false);
  }
};
// Fetch Questions for Admin
const fetchAdminQuestions = async () => {
  setLoadingAdminQuestions(true);
  setAdminQuestionMessage('');

  try {
    const { data, error } = await supabase
      .from('questions')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    setAdminQuestions(data || []);

  } catch (error) {
    console.error('Admin Questions Fetch Error:', error);
    setAdminQuestionMessage(error.message);

  } finally {
    setLoadingAdminQuestions(false);
  }
};

// Save Question
const handleSaveQuestion = async (e) => {
  e.preventDefault();
  setAdminQuestionMessage('');

  const options = questionForm.options.map(option => option.trim());

  if (!questionForm.test_id) {
    setAdminQuestionMessage('Please select a test.');
    return;
  }

  if (!questionForm.question_text.trim()) {
    setAdminQuestionMessage('Please enter a question.');
    return;
  }

  if (options.some(option => !option)) {
    setAdminQuestionMessage('Please fill all 4 options.');
    return;
  }

  const questionData = {
    test_id: questionForm.test_id,
    question_text: questionForm.question_text.trim(),
    options,
    correct_option_index: Number(questionForm.correct_option_index),
    explanation: questionForm.explanation.trim()
  };

  try {
    let error;

    if (editingQuestionId) {
      ({ error } = await supabase
        .from('questions')
        .update(questionData)
        .eq('id', editingQuestionId));
    } else {
      ({ error } = await supabase
        .from('questions')
        .insert([questionData]));
    }

    if (error) throw error;

    await fetchAdminQuestions();

    setQuestionForm({
      test_id: '',
      question_text: '',
      options: ['', '', '', ''],
      correct_option_index: 0,
      explanation: ''
    });

    setEditingQuestionId(null);

    setAdminQuestionMessage(
      editingQuestionId
        ? 'Question updated successfully!'
        : 'Question added successfully!'
    );

  } catch (error) {
    setAdminQuestionMessage(error.message);
  }
};

// Edit Question
const handleEditQuestion = (question) => {
  setEditingQuestionId(question.id);

  setQuestionForm({
    test_id: question.test_id,
    question_text: question.question_text,
    options: question.options || ['', '', '', ''],
    correct_option_index: question.correct_option_index,
    explanation: question.explanation || ''
  });

  setAdminQuestionMessage('');
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Delete Question
const handleDeleteQuestion = async (questionId) => {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this question?'
  );

  if (!confirmDelete) return;

  try {
    const { error } = await supabase
      .from('questions')
      .delete()
      .eq('id', questionId);

    if (error) throw error;

    await fetchAdminQuestions();
    setAdminQuestionMessage('Question deleted successfully!');

  } catch (error) {
    setAdminQuestionMessage(error.message);
  }
};

// Fetch All Students for Admin
const fetchAdminStudents = async () => {
  setLoadingAdminStudents(true);
  setAdminStudentMessage('');

  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, created_at')
      .order('created_at', { ascending: false });

    if (error) throw error;

    setAdminStudents(data || []);
  } catch (error) {
    console.error('Admin Student Fetch Error:', error);
    setAdminStudentMessage(error.message);
  } finally {
    setLoadingAdminStudents(false);
  }
};
// Fetch Admin Dashboard Statistics
const fetchAdminStats = async () => {
  try {
    const [testsResult, questionsResult, studentsResult] =
      await Promise.all([
        supabase.from('tests').select('*', { count: 'exact', head: true }),
        supabase.from('questions').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true })
      ]);

    if (testsResult.error) throw testsResult.error;
    if (questionsResult.error) throw questionsResult.error;
    if (studentsResult.error) throw studentsResult.error;

    setAdminStats({
      tests: testsResult.count || 0,
      questions: questionsResult.count || 0,
      students: studentsResult.count || 0
    });

  } catch (error) {
    console.error('Admin Stats Error:', error);
  }
};
// Fetch All Test Attempts for Admin
const fetchAdminAttempts = async () => {
  setLoadingAdminAttempts(true);
  setAdminAttemptMessage('');

  try {
    const { data, error } = await supabase
      .from('test_attempts')
      .select(`
        id,
        user_id,
        test_id,
        score,
        correct,
        wrong,
        attempted,
        unattempted,
        accuracy,
        total_questions,
        completed_at
      `)
      .order('completed_at', { ascending: false });

    if (error) throw error;

    const attempts = data || [];

    const userIds = [...new Set(attempts.map(item => item.user_id))];
    const testIds = [...new Set(attempts.map(item => item.test_id))];

    let profiles = [];
    let testsData = [];

    if (userIds.length > 0) {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds);

      if (profileError) throw profileError;
      profiles = profileData || [];
    }

    if (testIds.length > 0) {
      const { data: testData, error: testError } = await supabase
        .from('tests')
        .select('id, title')
        .in('id', testIds);

      if (testError) throw testError;
      testsData = testData || [];
    }

    const combinedData = attempts.map(attempt => ({
      ...attempt,
      profiles: profiles.find(profile => profile.id === attempt.user_id) || null,
      tests: testsData.find(test => test.id === attempt.test_id) || null
    }));

    setAdminAttempts(combinedData);

  } catch (error) {
    console.error('Admin Attempts Fetch Error:', error);
    setAdminAttemptMessage(error.message);
  } finally {
    setLoadingAdminAttempts(false);
  }
};
// Edit Existing Test
const handleEditTest = (test) => {
  setEditingTestId(test.id);

  setTestForm({
    exam_id: test.exam_id,
    title: test.title,
    duration_minutes: test.duration_minutes,
    total_questions: test.total_questions,
    marks_per_question: test.marks_per_question,
    negative_marks: test.negative_marks,
    is_active: test.is_active
  });

  setAdminTestMessage('');
};
// Save Test to Database
const handleSaveTest = async (e) => {
  e.preventDefault();

  setAdminTestMessage('');

  if (!testForm.exam_id || !testForm.title.trim()) {
    setAdminTestMessage('Please fill all required fields.');
    return;
  }

  const testData = {
    exam_id: testForm.exam_id,
    title: testForm.title.trim(),
    duration_minutes: Number(testForm.duration_minutes),
    total_questions: Number(testForm.total_questions),
    marks_per_question: Number(testForm.marks_per_question),
    negative_marks: Number(testForm.negative_marks),
    is_active: testForm.is_active
  };

  try {
    let result;

    if (editingTestId) {
      result = await supabase
        .from('tests')
        .update(testData)
        .eq('id', editingTestId);
    } else {
      result = await supabase
        .from('tests')
        .insert([testData]);
    }

    if (result.error) throw result.error;

    setAdminTestMessage(
      editingTestId
        ? 'Test updated successfully!'
        : 'Test added successfully!'
    );

    setTestForm({
      exam_id: '',
      title: '',
      duration_minutes: 10,
      total_questions: 10,
      marks_per_question: 2,
      negative_marks: 0.5,
      is_active: true
    });

    setEditingTestId(null);

    await fetchAdminTests();

  } catch (error) {
    console.error('Save Test Error:', error);
    setAdminTestMessage(error.message);
  }
};
// Save Exam (Add / Update)
const handleSaveExam = async (e) => {
  e.preventDefault();
  setAdminExamMessage('');

  try {
    const examData = {
      name: examForm.name.trim(),
      slug: examForm.slug.trim(),
      description: examForm.description.trim(),
      is_active: examForm.is_active
    };

    if (editingExamId) {
      const { error } = await supabase
        .from('exams')
        .update(examData)
        .eq('id', editingExamId);

      if (error) throw error;

      setAdminExamMessage('Exam updated successfully!');
    } else {
      const { error } = await supabase
        .from('exams')
        .insert([examData]);

      if (error) throw error;

      setAdminExamMessage('Exam added successfully!');
    }

    setExamForm({
      name: '',
      slug: '',
      description: '',
      is_active: true
    });

    setEditingExamId(null);
    await fetchAdminExams();

  } catch (error) {
    setAdminExamMessage(error.message);
  }
};
// Delete Exam
const handleDeleteExam = async (examId) => {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this exam?'
  );

  if (!confirmDelete) return;

  try {
    const { error } = await supabase
      .from('exams')
      .delete()
      .eq('id', examId);

    if (error) throw error;

    setAdminExamMessage('Exam deleted successfully!');
    await fetchAdminExams();

  } catch (error) {
    setAdminExamMessage(error.message);
  }
};
// Delete Test
const handleDeleteTest = async (testId) => {
  const confirmDelete = window.confirm(
    'Are you sure you want to delete this test?'
  );

  if (!confirmDelete) return;

  try {
    const { error } = await supabase
      .from('tests')
      .delete()
      .eq('id', testId);

    if (error) throw error;

    await fetchAdminTests();
    setAdminTestMessage('Test deleted successfully!');

    if (editingTestId === testId) {
      setEditingTestId(null);
      setTestForm({
        exam_id: '',
        title: '',
        duration_minutes: 10,
        total_questions: 10,
        marks_per_question: 2,
        negative_marks: 0.5,
        is_active: true
      });
    }

  } catch (error) {
    setAdminTestMessage(error.message);
  }
};
// Update Student Profile
const handleSaveProfile = async (e) => {
  e.preventDefault();
  setProfileMessage('');

  if (!profileName.trim()) {
    setProfileMessage('Please enter your full name.');
    return;
  }

  setProfileBusy(true);

  try {
    const { error } = await supabase.auth.updateUser({
      data: {
        full_name: profileName.trim()
      }
    });

    if (error) throw error;

    const { error: profileError } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        full_name: profileName.trim(),
        email: user.email
      });

    if (profileError) throw profileError;

    setUser({
      ...user,
      user_metadata: {
        ...user.user_metadata,
        full_name: profileName.trim()
      }
    });

    setProfileMessage('Profile updated successfully!');

  } catch (error) {
    setProfileMessage(error.message);
  } finally {
    setProfileBusy(false);
  }
};

  return (
    <div className="app">

      {/* Supabase Connection Status */}
      <div style={{ padding: '10px', textAlign: 'center' }}>
        Supabase Status: {connectionStatus}
      </div>


      {/* AUTH PAGE */}
{page === 'auth' && (
  <main className="test-page">
    <div className="test-panel">
      <span className="tag">EXAMPRO ACCOUNT</span>

     <h1>
  {isRecovery
    ? 'Set New Password'
    : resetPassword
      ? 'Reset Password'
      : authMode === 'login'
        ? 'Welcome Back!'
        : 'Create Account'}
</h1>
      <form
  onSubmit={
    isRecovery
      ? handleUpdatePassword
      : resetPassword
        ? handleForgotPassword
        : handleAuth
  }
>
        {!isRecovery && (
  <input
    type="email"
    placeholder="Enter your email"
    value={authEmail}
    onChange={(e) => setAuthEmail(e.target.value)}
    required
  />
)}

        {(!resetPassword || isRecovery) && (
  <input
    type="password"
    placeholder={isRecovery ? 'Enter your new password' : 'Enter your password'}
    value={authPassword}
    onChange={(e) => setAuthPassword(e.target.value)}
    minLength={6}
    required
  />
)}

        <button
  type="submit"
  className="primary-btn"
  disabled={authBusy}
>
  {authBusy
  ? 'Please wait...'
  : isRecovery
    ? 'Update Password'
    : resetPassword
      ? 'Send Reset Link'
      : authMode === 'login'
        ? 'Login'
        : 'Sign Up'}
</button>
{authMode === 'login' && !resetPassword && !isRecovery && (
  <button
    type="button"
    className="secondary-btn"
    onClick={() => {
      setResetPassword(true);
      setAuthMessage('');
      setAuthPassword('');
    }}
  >
    Forgot Password?
  </button>
)}
      </form>

      {authMessage && <p>{authMessage}</p>}

      {resetPassword ? (
  <button
    type="button"
    className="secondary-btn"
    onClick={() => {
      setResetPassword(false);
      setAuthMessage('');
    }}
  >
    Back to Login
  </button>
) : (
  <div>
    <p>
      {authMode === 'login'
        ? "Don't have an account?"
        : 'Already have an account?'}
    </p>

    <button
      type="button"
      className="secondary-btn"
      onClick={() => {
        setAuthMode(authMode === 'login' ? 'signup' : 'login');
        setAuthMessage('');
      }}
    >
      {authMode === 'login' ? 'Create Account' : 'Login'}
    </button>
  </div>
)}
      <button
        className="secondary-btn"
        onClick={() => setPage('home')}
      >
        Back to Home
      </button>
    </div>
  </main>
)}


{/* ADMIN DASHBOARD */}
{page === 'admin' && (
  <div className="admin-layout">

    {/* ADMIN MOBILE MENU BUTTON */}
<button
  className="admin-menu-toggle"
  onClick={() => setAdminMenuOpen(!adminMenuOpen)}
>
  ☰
</button>

{/* SIDEBAR */}
<aside className={`admin-sidebar ${adminMenuOpen ? 'open' : ''}`}>
      <h2 className="admin-logo">Exam<span>Pro</span></h2>

      <p className="sidebar-heading">MAIN MENU</p>

      <button
  className={`admin-nav ${adminTab === 'dashboard' ? 'active' : ''}`}
  onClick={() => {
    setAdminTab('dashboard');
    fetchAdminStats();
  }}
>
  📊 Dashboard
</button>

<button
  className={`admin-nav ${adminTab === 'exams' ? 'active' : ''}`}
  onClick={() => {
    setAdminTab('exams');
    fetchAdminExams();
  }}
>
  📚 Manage Exams
</button>
      <button
  className={`admin-nav ${adminTab === 'tests' ? 'active' : ''}`}
  onClick={() => {
    setAdminTab('tests');
    fetchAdminExams();
    fetchAdminTests();
  }}
>
  📝 Manage Tests
</button>

      <button
  className={`admin-nav ${adminTab === 'questions' ? 'active' : ''}`}
  onClick={async () => {
    setAdminTab('questions');
    await fetchAdminTests();
    await fetchAdminQuestions();
  }}
>
  ❓ Manage Questions
</button>
<button
  className={`admin-nav ${adminTab === 'students' ? 'active' : ''}`}
  onClick={() => {
    setAdminTab('students');
    fetchAdminStudents();
  }}
>
  👥 Manage Students
</button>

<button
  className={`admin-nav ${adminTab === 'attempts' ? 'active' : ''}`}
  onClick={() => {
    setAdminTab('attempts');
    fetchAdminAttempts();
  }}
>
  📈 Test Attempts & Reports
</button>
      <div className="sidebar-bottom">
        <button className="admin-nav" onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </aside>

    {/* MAIN CONTENT */}
    <main className="admin-main">
      
{adminTab === 'dashboard' && (
  <>
      <header className="admin-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Welcome back, Admin!</p>
        </div>

        <span className="admin-profile">👤 Admin</span>
      </header>

      <section className="admin-stats">

        <div className="admin-stat-card">
  <span>Total Exams</span>
  <h2>{exams.length}</h2>
</div>

<div className="admin-stat-card">
  <span>Total Tests</span>
  <h2>{adminStats.tests}</h2>
</div>

<div className="admin-stat-card">
  <span>Total Questions</span>
  <h2>{adminStats.questions}</h2>
</div>

<div className="admin-stat-card">
  <span>Total Students</span>
  <h2>{adminStats.students}</h2>
</div>

      </section>

      <section className="admin-welcome">
        <h2>Welcome to ExamPro Admin Panel</h2>
        <p>
          Manage your exams, mock tests and questions
          from one place.
        </p>
      </section>
{/* ADD NEW TEST FORM */}

<section className="admin-welcome">
  <h2>Add New Exam</h2>

  <form onSubmit={handleSaveExam}>
    <input
      type="text"
      placeholder="Exam Name (e.g. SSC CGL)"
      value={examForm.name}
      onChange={(e) =>
        setExamForm({ ...examForm, name: e.target.value })
      }
      required
    />

    <input
      type="text"
      placeholder="Exam Slug (e.g. ssc-cgl)"
      value={examForm.slug}
      onChange={(e) =>
        setExamForm({ ...examForm, slug: e.target.value })
      }
      required
    />

    <textarea
      placeholder="Exam Description"
      value={examForm.description}
      onChange={(e) =>
        setExamForm({ ...examForm, description: e.target.value })
      }
    />

    <label>
      <input
        type="checkbox"
        checked={examForm.is_active}
        onChange={(e) =>
          setExamForm({
            ...examForm,
            is_active: e.target.checked
          })
        }
      />
      Active Exam
    </label>

    <button type="submit" className="primary-btn">
      {editingExamId ? 'Update Exam' : 'Add Exam'}
    </button>

    {adminExamMessage && <p>{adminExamMessage}</p>}
  </form>
</section>

  </>
)}

{adminTab === 'questions' && (
  <>
    <header className="admin-header">
      <div>
        <h1>Manage Questions</h1>
        <p>Add and manage exam questions here.</p>
      </div>
      <span className="admin-profile">👤 Admin</span>
    </header>

    <section className="admin-question-card">
      <div className="question-card-heading">
        <h2>＋ Add New Question</h2>
      </div>

      <form className="question-form" onSubmit={handleSaveQuestion}>

        <div className="question-field">
          <label>Select Test</label>
          <select
            value={questionForm.test_id}
            onChange={(e) =>
              setQuestionForm({
                ...questionForm,
                test_id: e.target.value
              })
            }
            required
          >
            <option value="">Select Test</option>
            {adminTests.map((test) => (
              <option key={test.id} value={test.id}>
                {test.title}
              </option>
            ))}
          </select>
        </div>

        <div className="question-field">
          <label>Correct Answer</label>
          <select
            value={questionForm.correct_option_index}
            onChange={(e) =>
              setQuestionForm({
                ...questionForm,
                correct_option_index: Number(e.target.value)
              })
            }
          >
            <option value={0}>Option 1</option>
            <option value={1}>Option 2</option>
            <option value={2}>Option 3</option>
            <option value={3}>Option 4</option>
          </select>
        </div>

        <div className="question-field">
          <label>Question</label>
          <textarea
            placeholder="Enter your question here..."
            value={questionForm.question_text}
            onChange={(e) =>
              setQuestionForm({
                ...questionForm,
                question_text: e.target.value
              })
            }
            required
          />
        </div>

        <div className="question-field">
          <label>Explanation</label>
          <textarea
            placeholder="Enter answer explanation..."
            value={questionForm.explanation}
            onChange={(e) =>
              setQuestionForm({
                ...questionForm,
                explanation: e.target.value
              })
            }
          />
        </div>

        <div className="question-options">
          <h3>Options (2 × 2 Grid)</h3>

          <div className="question-options-grid">
            {questionForm.options.map((option, index) => (
              <div className="question-option-field" key={index}>
                <label>{String.fromCharCode(65 + index)}.</label>
                <input
                  type="text"
                  placeholder={`Enter option ${index + 1}`}
                  value={option}
                  onChange={(e) => {
                    const updatedOptions = [...questionForm.options];
                    updatedOptions[index] = e.target.value;

                    setQuestionForm({
                      ...questionForm,
                      options: updatedOptions
                    });
                  }}
                  required
                />
              </div>
            ))}
          </div>
        </div>

        <div className="question-form-actions">
          <button type="submit" className="primary-btn">
            {editingQuestionId ? 'Update Question' : '＋ Add Question'}
          </button>

          {adminQuestionMessage && (
            <p>{adminQuestionMessage}</p>
          )}
        </div>

      </form>
    </section>

    {/* Existing Questions */}
<section className="admin-question-card existing-questions">

  <div className="question-card-heading">
    <h2>☷ Existing Questions ({adminQuestions.length})</h2>
  </div>

  <div className="existing-question-list">

    {loadingAdminQuestions ? (
      <p>Loading questions...</p>
    ) : adminQuestions.length === 0 ? (
      <p>No questions added yet.</p>
    ) : (

      adminQuestions.map((question, index) => (
        <div className="existing-question-item" key={question.id}>

          <div className="existing-question-content">

            <h3>
              {index + 1}. {question.question_text}
            </h3>

            <p className="question-test-name">
              Test: {
                adminTests.find(
                  test => test.id === question.test_id
                )?.title || 'Unknown Test'
              }
            </p>

            <div className="existing-options">
              {question.options.map((option, optionIndex) => (
                <span key={optionIndex}>
                  {String.fromCharCode(65 + optionIndex)}. {option}
                </span>
              ))}
            </div>

            <p className="correct-answer">
              ✓ Correct Answer: {
                question.options[question.correct_option_index]
              }
            </p>

            {question.explanation && (
              <p className="question-explanation">
                💡 Explanation: {question.explanation}
              </p>
            )}

          </div>

          <div className="existing-question-actions">

            <button
              type="button"
              className="primary-btn"
              onClick={() => handleEditQuestion(question)}
            >
              ✏️ Edit
            </button>

            <button
              type="button"
              className="secondary-btn"
              onClick={() => handleDeleteQuestion(question.id)}
            >
              🗑️ Delete
            </button>

          </div>

        </div>
      ))

    )}

  </div>

</section>
  </>
)}


{adminTab === 'exams' && (
  <>
    <header className="admin-header">
      <div>
        <h1>Manage Exams</h1>
        <p>Add, edit and manage competitive exams.</p>
      </div>
      <span className="admin-profile">👤 Admin</span>
    </header>

    <section className="admin-welcome">
      <h2>Add New Exam</h2>

      <form
        className="exam-form"
        onSubmit={handleSaveExam}
      >
        <input
          type="text"
          placeholder="Exam Name (e.g. SSC CGL)"
          value={examForm.name}
          onChange={(e) =>
            setExamForm({ ...examForm, name: e.target.value })
          }
          required
        />

        <input
          type="text"
          placeholder="Exam Slug (e.g. ssc-cgl)"
          value={examForm.slug}
          onChange={(e) =>
            setExamForm({ ...examForm, slug: e.target.value })
          }
          required
        />

        <textarea
          placeholder="Exam Description"
          value={examForm.description}
          onChange={(e) =>
            setExamForm({ ...examForm, description: e.target.value })
          }
        />

        <label>
          <input
            type="checkbox"
            checked={examForm.is_active}
            onChange={(e) =>
              setExamForm({
                ...examForm,
                is_active: e.target.checked
              })
            }
          />
          Active Exam
        </label>

        <button type="submit" className="primary-btn">
          {editingExamId ? 'Update Exam' : 'Add Exam'}
        </button>

        {editingExamId && (
          <button
            type="button"
            onClick={() => {
              setEditingExamId(null);
              setExamForm({
                name: '',
                slug: '',
                description: '',
                is_active: true
              });
            }}
          >
            Cancel Edit
          </button>
        )}

        {adminExamMessage && <p>{adminExamMessage}</p>}
      </form>
    </section>

    <section className="admin-welcome">
      <h2>All Exams</h2>

      {loadingAdminExams && <p>Loading exams...</p>}

      {!loadingAdminExams && adminExams.length === 0 && (
        <p>No exams found.</p>
      )}

      {adminExams.map((exam) => (
        <div key={exam.id} className="admin-stat-card">
          <h3>{exam.name}</h3>
          <p>{exam.slug}</p>
          <p>{exam.description}</p>
          <p>Status: {exam.is_active ? 'Active' : 'Inactive'}</p>

          <button
            type="button"
            onClick={() => {
              setEditingExamId(exam.id);
              setExamForm({
                name: exam.name || '',
                slug: exam.slug || '',
                description: exam.description || '',
                is_active: exam.is_active
              });
            }}
          >
            Edit
          </button>

          <button
            type="button"
            onClick={() => handleDeleteExam(exam.id)}
          >
            Delete
          </button>
        </div>
      ))}
    </section>
  </>
)}

{adminTab === 'tests' && (
  <section>
    <header className="admin-header">
      <div>
        <h1>Manage Tests</h1>
        <p>Create and manage exam tests here.</p>
      </div>

      <span className="admin-profile">👤 Admin</span>
    </header>

    <section className="admin-welcome">
      <h2>Test Management</h2>
      <p>Manage all tests for your exams.</p>
    </section>
    <div className="admin-welcome">
  <h2>Add New Test</h2>

  <form
    className="exam-form"
    onSubmit={handleSaveTest}
  >
    <label>Select Exam</label>
    <select
      value={testForm.exam_id}
      onChange={(e) =>
        setTestForm({ ...testForm, exam_id: e.target.value })
      }
      required
    >
      <option value="">Select Exam</option>

      {adminExams.map((exam) => (
        <option key={exam.id} value={exam.id}>
          {exam.name}
        </option>
      ))}
    </select>

    <label>Test Title</label>
    <input
      type="text"
      placeholder="Enter test title"
      value={testForm.title}
      onChange={(e) =>
        setTestForm({ ...testForm, title: e.target.value })
      }
      required
    />

    <label>Duration (Minutes)</label>
    <input
      type="number"
      min="1"
      value={testForm.duration_minutes}
      onChange={(e) =>
        setTestForm({ ...testForm, duration_minutes: e.target.value })
      }
      required
    />

    <label>Total Questions</label>
    <input
      type="number"
      min="1"
      value={testForm.total_questions}
      onChange={(e) =>
        setTestForm({ ...testForm, total_questions: e.target.value })
      }
      required
    />

    <label>Marks Per Question</label>
    <input
      type="number"
      step="0.25"
      min="0"
      value={testForm.marks_per_question}
      onChange={(e) =>
        setTestForm({ ...testForm, marks_per_question: e.target.value })
      }
      required
    />

    <label>Negative Marks</label>
    <input
      type="number"
      step="0.25"
      min="0"
      value={testForm.negative_marks}
      onChange={(e) =>
        setTestForm({ ...testForm, negative_marks: e.target.value })
      }
      required
    />

    <label>
      <input
        type="checkbox"
        checked={testForm.is_active}
        onChange={(e) =>
          setTestForm({ ...testForm, is_active: e.target.checked })
        }
      />
      Active Test
    </label>

   <button type="submit" className="primary-btn">
  {editingTestId ? 'Update Test' : 'Add Test'}
</button>

{editingTestId && (
  <button
    type="button"
    className="secondary-btn"
    onClick={() => {
      setEditingTestId(null);
      setTestForm({
        exam_id: '',
        title: '',
        duration_minutes: 10,
        total_questions: 10,
        marks_per_question: 2,
        negative_marks: 0.5,
        is_active: true
      });
      setAdminTestMessage('');
    }}
  >
    Cancel Edit
  </button>
)}
  </form>
</div>

    {loadingAdminTests && <p>Loading tests...</p>}

    {adminTestMessage && (
      <p className="error-message">{adminTestMessage}</p>
    )}

    {!loadingAdminTests && !adminTestMessage && (
      <div className="admin-stats">
        <div className="admin-stat-card">
          <h3>Total Tests</h3>
          <p>{adminTests.length}</p>
        </div>
      </div>
    )}
    {/* ALL TESTS LIST */}
<div className="admin-welcome">
  <h2>All Tests</h2>
  <p>View and manage all created tests.</p>

  {adminTests.length === 0 ? (
    <p>No tests available yet.</p>
  ) : (
    <div className="admin-stats">
      {adminTests.map((test) => {
        const exam = adminExams.find(
          (item) => item.id === test.exam_id
        );

        return (
          <div className="admin-stat-card" key={test.id}>
            <h3>{test.title}</h3>

            <p>
              <strong>Exam:</strong> {exam?.name || 'Unknown Exam'}
            </p>

            <p>
              <strong>Duration:</strong> {test.duration_minutes} Minutes
            </p>

            <p>
              <strong>Total Questions:</strong> {test.total_questions}
            </p>

            <p>
              <strong>Marks:</strong> {test.marks_per_question}
            </p>

            <p>
              <strong>Negative Marks:</strong> {test.negative_marks}
            </p>

            <p>
              <strong>Status:</strong>{' '}
              {test.is_active ? 'Active' : 'Inactive'}
            </p>
            <button
  type="button"
  className="primary-btn"
  onClick={() => handleEditTest(test)}
>
  ✏️ Edit Test
</button>
<button
  type="button"
  className="secondary-btn"
  onClick={() => handleDeleteTest(test.id)}
>
  🗑️ Delete Test
</button>
          </div>
        );
      })}
    </div>
  )}
</div>
  </section>
)}
{adminTab === 'students' && (
  <section className="admin-content">
    <div className="admin-header">
      <div>
        <h1>Manage Students</h1>
        <p>View and manage registered students.</p>
      </div>
    </div>

    <div className="admin-stat-card">
      <h3>Total Students</h3>
      <h2>{adminStudents.length}</h2>
    </div>

    <div className="admin-form-card">
      <input
        type="text"
        placeholder="Search students by name or email..."
        value={studentSearch}
        onChange={(e) => setStudentSearch(e.target.value)}
      />
    </div>

    {loadingAdminStudents ? (
      <p>Loading students...</p>
    ) : adminStudentMessage ? (
      <p className="error-message">{adminStudentMessage}</p>
    ) : adminStudents.filter((student) =>
        `${student.full_name || ''} ${student.email || ''}`
          .toLowerCase()
          .includes(studentSearch.toLowerCase())
      ).length === 0 ? (
      <p>No students found.</p>
    ) : (
      <div className="admin-form-card">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {adminStudents
                .filter((student) =>
                  `${student.full_name || ''} ${student.email || ''}`
                    .toLowerCase()
                    .includes(studentSearch.toLowerCase())
                )
                .map((student) => (
                  <tr key={student.id}>
                    <td>{student.full_name || 'Student'}</td>
                    <td>{student.email || 'N/A'}</td>
                    <td>
                      {student.created_at
                        ? new Date(student.created_at).toLocaleDateString()
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    )}
  </section>
)}

{adminTab === 'attempts' && (
  <section className="admin-content">
    <div className="admin-header">
      <div>
        <h1>Test Attempts & Reports</h1>
        <p>View student test performance and results.</p>
      </div>
    </div>

    <div className="admin-stat-card">
      <h3>Total Test Attempts</h3>
      <h2>{adminAttempts.length}</h2>
    </div>

    <div className="admin-form-card">
      <input
        type="text"
        placeholder="Search by student, email or test..."
        value={attemptSearch}
        onChange={(e) => setAttemptSearch(e.target.value)}
      />
    </div>

    {loadingAdminAttempts ? (
      <p>Loading test attempts...</p>
    ) : adminAttemptMessage ? (
      <p className="error-message">{adminAttemptMessage}</p>
    ) : (
      <div className="admin-form-card">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Test</th>
                <th>Score</th>
                <th>Correct</th>
                <th>Wrong</th>
                <th>Unattempted</th>
                <th>Accuracy</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {adminAttempts
                .filter((attempt) =>
                  `${attempt.profiles?.full_name || ''} ${attempt.profiles?.email || ''} ${attempt.tests?.title || ''}`
                    .toLowerCase()
                    .includes(attemptSearch.toLowerCase())
                )
                .map((attempt) => (
                  <tr key={attempt.id}>
                    <td>
                      <strong>{attempt.profiles?.full_name || 'Student'}</strong>
                      <br />
                      {attempt.profiles?.email || 'N/A'}
                    </td>
                    <td>{attempt.tests?.title || 'Unknown Test'}</td>
                    <td>{attempt.score ?? 0}</td>
                    <td>{attempt.correct ?? 0}</td>
                    <td>{attempt.wrong ?? 0}</td>
                    <td>{attempt.unattempted ?? 0}</td>
                    <td>{attempt.accuracy ?? 0}%</td>
                    <td>
                      {attempt.completed_at
                        ? new Date(attempt.completed_at).toLocaleDateString()
                        : 'N/A'}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {adminAttempts.length === 0 && (
            <p>No test attempts found.</p>
          )}
        </div>
      </div>
    )}
  </section>
)}

    </main>
  </div>
)}



{/* STUDENT DASHBOARD */}
{page === 'student' && (
  <div className="student-layout">

    <StudentSidebar
  activePage="student"
  setPage={setPage}
  handleLogout={handleLogout}
/>

    <main className="student-main">

      <header className="student-header">
        <div>
          <span className="student-small-tag">
            STUDENT PORTAL
          </span>
          <h1>My Dashboard</h1>
          <p>Track your preparation and keep learning.</p>
        </div>

        <div className="student-user-profile">
          <div className="student-avatar">👤</div>
          <div>
            <strong>Student</strong>
            <span>{user?.email || 'Welcome'}</span>
          </div>
        </div>
      </header>

      <section className="student-welcome">
        <div>
          <span>WELCOME BACK 👋</span>
          <h2>Ready to achieve your goals?</h2>
          <p>
            Your next mock test is waiting. Keep practicing
            and move one step closer to success.
          </p>

          <button
  className="student-cta"
  onClick={() => {
    document.getElementById('student-exams')?.scrollIntoView({
      behavior: 'smooth'
    });
  }}
>
  Explore Exams →
</button>
        </div>

        <div className="student-welcome-icon">🎓</div>
      </section>

      <section className="student-stats">

  <div className="student-stat-card">
    <div className="student-stat-icon blue">📝</div>
    <div>
      <span>Total Tests Attempted</span>
      <h2>{totalAttempts}</h2>
    </div>
  </div>

  <div className="student-stat-card">
    <div className="student-stat-icon purple">📊</div>
    <div>
      <span>Average Score</span>
      <h2>{averageScore}</h2>
    </div>
  </div>

  <div className="student-stat-card">
    <div className="student-stat-icon green">🏆</div>
    <div>
      <span>Best Score</span>
      <h2>{bestScore}</h2>
    </div>
  </div>

</section>

      <section className="student-exams-section" id="student-exams">
        <div className="student-section-heading">
          <div>
            <h2>Choose Your Exam</h2>
            <p>Select an exam to explore available mock tests.</p>
          </div>

          <button
            className="student-view-all"
            onClick={() => setPage('home')}
          >
            View All →
          </button>
        </div>

        {loadingExams ? (
          <p className="student-info">Loading exams...</p>
        ) : examError ? (
          <p className="student-info">{examError}</p>
        ) : exams.length === 0 ? (
          <p className="student-info">
            No active exams available right now.
          </p>
        ) : (
          <div className="student-exam-grid">
            {exams.map((exam) => (
              <div className="student-exam-card" key={exam.id}>
                <div className="student-exam-icon">
                  {iconMap[exam.slug] || '📖'}
                </div>

                <h3>{exam.name}</h3>

                <p>
                  {exam.description ||
                    'Practice and prepare with mock tests.'}
                </p>

                <button
                  onClick={() => openExamTests(exam)}
                >
                  Explore Tests →
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
      <section className="student-exams-section">

  <div className="student-section-heading">
    <div>
      <h2>Recent Activity</h2>
      <p>Your latest mock test attempts.</p>
    </div>

    <button
      className="student-view-all"
      onClick={() => {
        setPage('history');
        fetchTestHistory();
      }}
    >
      View History →
    </button>
  </div>

  {historyLoading ? (
    <p className="student-info">Loading activity...</p>
  ) : testHistory.length === 0 ? (
    <p className="student-info">
      No recent activity. Start your first mock test!
    </p>
  ) : (
    <div className="student-exam-grid">
      {testHistory.slice(0, 3).map((attempt) => (
        <div className="student-exam-card" key={attempt.id}>
          <h3>{attempt.tests?.title || 'Mock Test'}</h3>
          <p>Score: <strong>{attempt.score}</strong></p>
          <p>Accuracy: {attempt.accuracy}%</p>
          <p>
            Date: {new Date(attempt.completed_at).toLocaleDateString('en-IN')}
          </p>
        </div>
      ))}
    </div>
  )}

</section>

      <footer className="student-footer">
        © 2026 ExamPro. Keep learning, keep growing.
      </footer>

    </main>
  </div>
)}


      {/* HOME PAGE */}
      {page === 'home' && (
        <>
          <nav className="navbar">
            <a href="#" className="logo">
              Exam<span>Pro</span>
            </a>

            <div className="nav-links">
              <a href="#home">Home</a>
              <a href="#exams">Exams</a>
              <a href="#features">Features</a>
            </div>

            <button
  className="login-btn"
  onClick={() => {
    setAuthMode('login');
    setAuthMessage('');
    setPage('auth');
  }}
>
  Login / Sign Up
</button>
          </nav>

          <main>
            {/* Hero Section */}
            <section className="hero" id="home">
              <div className="hero-content">
                <span className="tag">
                  YOUR EXAM PREPARATION PARTNER
                </span>

                <h1>
                  One Platform.
                  <br />
                  <span>Every Competitive Exam.</span>
                </h1>

                <p>
                  Practice smarter, prepare better and achieve your dream government job.
                </p>

                <div className="hero-buttons">
                  <a href="#exams" className="primary-btn">
                    Explore Mock Tests →
                  </a>
                </div>
              </div>

              <div className="hero-visual">
                <div className="visual-card">
                  <div className="visual-icon">🎓</div>
                  <h3>Ready to succeed?</h3>
                  <p>Your next opportunity starts here.</p>
                </div>
              </div>
            </section>

            {/* Exams Section */}
            <section className="exams-section" id="exams">
              <div className="section-heading">
                <div>
                  <span className="tag">
                    CHOOSE YOUR DESTINATION
                  </span>

                  <h2>
                    Explore <span>Exams</span>
                  </h2>

                  <p>
                    Select your exam and start preparing today.
                  </p>
                </div>
              </div>

              <div className="exam-grid">
                {loadingExams ? (
                  <p>Loading exams...</p>
                ) : examError ? (
                  <p>Unable to load exams: {examError}</p>
                ) : exams.length === 0 ? (
                  <p>No active exams available.</p>
                ) : (
                  exams.map((exam) => (
                    <div className="exam-card" key={exam.id}>
                      <div className="exam-icon">
                        {iconMap[exam.slug] || '📝'}
                      </div>

                      <h3>{exam.name}</h3>

                      <p>
                        {exam.description || 'Practice mock tests'}
                      </p>

                      <button
                        className="start-btn"
                        onClick={() => openExamTests(exam)}
                      >
                        Explore Tests →
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </main>
        </>
      )}

      {/* EXAM TESTS PAGE */}
      {page === 'tests' && (
        <main className="test-page">
          <div className="test-panel">
            <span className="tag">AVAILABLE MOCK TESTS</span>

            <h1>{selectedExam?.name || 'Available Tests'}</h1>

            <p>Select a test to begin your preparation.</p>

            {loadingTests ? (
              <p>Loading tests...</p>
            ) : testError ? (
              <p>Unable to load tests: {testError}</p>
            ) : tests.length === 0 ? (
              <p>No tests available for this exam yet.</p>
            ) : (
              <div className="exam-grid">
                {tests.map((test) => (
                  <div className="exam-card" key={test.id}>
                    <h3>{test.title}</h3>

                    <p>
                      Questions: {test.total_questions}
                    </p>

                    <p>
                      Duration: {test.duration_minutes} Minutes
                    </p>

                    <p>
                      Correct Answer: +{test.marks_per_question} Marks
                    </p>

                    <p>
                      Negative Marks: -{test.negative_marks}
                    </p>

                    <button
                      className="start-btn"
                      onClick={() => startTest(test)}
                      disabled={loadingQuestions}
                    >
                      {loadingQuestions && selectedTest?.id === test.id
                        ? 'Loading Questions...'
                        : 'Start Test →'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {questionError && (
              <p style={{ color: 'red', marginTop: '15px' }}>
                {questionError}
              </p>
            )}

            <button
              className="secondary-btn"
              onClick={() => setPage('home')}
            >
              ← Back to Exams
            </button>
          </div>
        </main>
      )}

      {/* INSTRUCTIONS PAGE */}
      {page === 'instructions' && (
        <main className="test-page">
          <div className="test-panel">
            <span className="tag">
              {selectedExam?.name || 'MOCK TEST'}
            </span>

            <h1>{selectedTest?.title || 'Mock Test Instructions'}</h1>

            <p>
              Total Questions:{' '}
              <strong>{testQuestions.length}</strong>
            </p>

            <p>
              Duration:{' '}
              <strong>
                {selectedTest?.duration_minutes || 10} Minutes
              </strong>
            </p>

            <p>
              Correct Answer:{' '}
              <strong>
                +{marksPerQuestion} Marks
              </strong>
            </p>

            <p>
              Wrong Answer:{' '}
              <strong>
                -{negativeMarks} Marks
              </strong>
            </p>

            <p>
              Unattempted: <strong>0 Marks</strong>
            </p>

            <button
              className="primary-btn"
              onClick={() => setPage('test')}
              disabled={testQuestions.length === 0}
            >
              Start Test →
            </button>

            <button
              className="secondary-btn"
              onClick={() => setPage('tests')}
            >
              Back to Tests
            </button>
          </div>
        </main>
      )}

      {/* TEST PAGE */}
      {page === 'test' && (
        <main className="test-page">
          <div className="test-header">
            <h2>{selectedTest?.title || 'Mock Test'}</h2>

            <div className="timer">
              ⏱ {formatTime(time)}
            </div>
          </div>

          <div className="test-layout">
            {/* Question Panel */}
            <div className="test-panel">
              {testQuestions.length > 0 && (
                <>
                  <div className="question-top">
                    <strong>
                      Question {current + 1} / {testQuestions.length}
                    </strong>

                    <span>
                      {selected[current] !== undefined
                        ? 'Answered'
                        : 'Not Answered'}
                    </span>
                  </div>

                  <h2>{testQuestions[current]?.question}</h2>

                  {/* Options */}
                  <div className="options-list">
                    {testQuestions[current]?.options.map(
                      (option, index) => (
                        <button
                          key={index}
                          className={`option ${
                            selected[current] === index ? 'selected' : ''
                          }`}
                          onClick={() =>
                            setSelected((previous) => ({
                              ...previous,
                              [current]: index
                            }))
                          }
                        >
                          <span>
                            {String.fromCharCode(65 + index)}.
                          </span>
                          {' '}{option}
                        </button>
                      )
                    )}
                  </div>

                  {/* Review Controls */}
                  <div className="review-controls">
                    <button
                      className="review-btn"
                      onClick={() => {
                        setMarked((previous) =>
                          previous.includes(current)
                            ? previous.filter((index) => index !== current)
                            : [...previous, current]
                        );
                      }}
                    >
                      {marked.includes(current)
                        ? '✓ Remove Review'
                        : '⚑ Mark for Review'}
                    </button>

                    <button
                      className="clear-btn"
                      onClick={() => {
                        setSelected((previous) => {
                          const updated = { ...previous };
                          delete updated[current];
                          return updated;
                        });
                      }}
                    >
                      Clear Response
                    </button>
                  </div>

                  {/* Previous and Next */}
                  <div className="test-controls">
                    <button
                      className="secondary-btn"
                      disabled={current === 0}
                      onClick={() => setCurrent((previous) => previous - 1)}
                    >
                      ← Previous
                    </button>

                    {current < testQuestions.length - 1 ? (
                      <button
                        className="primary-btn"
                        onClick={() => setCurrent((previous) => previous + 1)}
                      >
                        Next →
                      </button>
                    ) : (
                      <button
  className="primary-btn"
  onClick={() => submitTest(false)}
  disabled={submissionBusy}
>
  {submissionBusy ? 'Submitting...' : 'Submit Test'}
</button>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Question Navigation */}
            <aside className="test-panel question-nav">
              <h3>Question Navigation</h3>

              <div className="question-numbers">
                {testQuestions.map((_, index) => (
                  <button
                    key={index}
                    className={`question-number
                      ${current === index ? 'active' : ''}
                      ${selected[index] !== undefined ? 'answered' : ''}
                      ${marked.includes(index) ? 'marked' : ''}
                    `}
                    onClick={() => setCurrent(index)}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>

              <p>
                Answered: {attempted} / {testQuestions.length}
              </p>

              <button
                className="submit-btn"
                onClick={submitTest}
              >
                Submit Test
              </button>
            </aside>
          </div>
        </main>
      )}

      {/* RESULT PAGE */}
      {page === 'result' && (
        <main className="test-page">
          <div className="test-panel result-panel">
            <span className="tag">TEST COMPLETED</span>

            <h1>Your Performance Analysis</h1>

            <div className="result-score">
              {score.toFixed(2)} / {maxMarks}
            </div>

            <p className="result-subtitle">
              Your Final Score
            </p>

            {/* Analysis Cards */}
            <div className="analysis-grid">
              <div className="analysis-card">
                <span>Total Questions</span>
                <strong>{testQuestions.length}</strong>
              </div>

              <div className="analysis-card">
                <span>Attempted</span>
                <strong>{attempted}</strong>
              </div>

              <div className="analysis-card correct-card">
                <span>Correct</span>
                <strong>{correct}</strong>
              </div>

              <div className="analysis-card wrong-card">
                <span>Incorrect</span>
                <strong>{wrong}</strong>
              </div>

              <div className="analysis-card">
                <span>Unattempted</span>
                <strong>{unattempted}</strong>
              </div>

              <div className="analysis-card">
                <span>Accuracy</span>
                <strong>{accuracy}%</strong>
              </div>
            </div>

            {/* Score Details */}
            <div className="result-stats">
              <p>
                Correct Marks:
                <strong>
                  {' '}+{(correct * marksPerQuestion).toFixed(2)}
                </strong>
              </p>

              <p>
                Negative Marks:
                <strong>
                  {' '}-{(wrong * negativeMarks).toFixed(2)}
                </strong>
              </p>

              <p>
                Final Score:
                <strong>
                  {' '}{score.toFixed(2)}
                </strong>
              </p>
            </div>

            {/* Question-wise Solutions */}
            <h2>Question-wise Solutions</h2>

            <div className="solutions-list">
  {testQuestions.map((question, index) => {
    const solution = testResult?.solutions?.find(
      (item) => item.id === question.id
    );

    return (
      <div className="solution-card" key={question.id || index}>
        <h3>Question {index + 1}</h3>

        <p>{question.question}</p>

        <p>
          Your Answer:{' '}
          <strong>
            {selected[index] !== undefined
              ? question.options[selected[index]]
              : 'Not Attempted'}
          </strong>
        </p>

        <p>
          Correct Answer:{' '}
          <strong className="correct-text">
            {solution
              ? question.options[solution.correct_option_index]
              : 'Unavailable'}
          </strong>
        </p>

        <p className="explanation">
          Explanation: {solution?.explanation || 'Explanation unavailable.'}
        </p>

        <span
          className={
            selected[index] === undefined
              ? 'status-unattempted'
              : solution?.is_correct
                ? 'status-correct'
                : 'status-wrong'
          }
        >
          {selected[index] === undefined
            ? 'Not Attempted'
            : solution?.is_correct
              ? 'Correct'
              : 'Incorrect'}
        </span>
      </div>
    );
  })}
</div>
{/* Guest Login / Signup */}
{!user && (
  <div className="guest-result-actions">

    <h2>Save Your Progress!</h2>

    <p>
      Create an account to save your test results
      and track your performance.
    </p>

    <button
      className="primary-btn"
      onClick={() => {
        setAuthMode('signup');
        setPage('auth');
      }}
    >
      Create Free Account
    </button>

    <button
      className="secondary-btn"
      onClick={() => {
        setAuthMode('login');
        setPage('auth');
      }}
    >
      Already have an account? Login
    </button>

  </div>
)}
            {/* Result Actions */}
            <div className="result-actions">
              <button
                className="start-btn"
                onClick={() => openExamTests(selectedExam)}
              >
                Explore Tests →
              </button>

              <button
  className="secondary-btn"
  onClick={() => setPage('student')}
>
  🏠 Back to Student Dashboard
</button>
            </div>
          </div>
        </main>
      )}

      {/* FOOTER */}
      {page === 'home' && (
        <footer>
          <a href="#" className="logo">
            Exam<span>Pro</span>
          </a>

          <p>Prepare • Practice • Perform</p>

          <small>
            © 2026 ExamPro. All rights reserved.
          </small>
        </footer>
      )}

      {/* MY TEST HISTORY */}
{page === 'history' && (
  <div className="student-layout">

    <StudentSidebar
  activePage="history"
  setPage={setPage}
  handleLogout={handleLogout}
/>

    <main className="student-main">

      <header className="student-header">
        <div>
          <span className="student-small-tag">
            STUDENT PORTAL
          </span>
          <h1>My Test History</h1>
          <p>Track all your previous mock test attempts.</p>
        </div>
      </header>

      <section className="student-exams-section">
        <div className="student-stats">

  <div className="student-stat-card">
    <div className="student-stat-icon blue">📝</div>
    <div>
      <span>Total Tests Attempted</span>
      <h2>{totalAttempts}</h2>
    </div>
  </div>

  <div className="student-stat-card">
    <div className="student-stat-icon purple">📊</div>
    <div>
      <span>Average Score</span>
      <h2>{averageScore}</h2>
    </div>
  </div>

  <div className="student-stat-card">
    <div className="student-stat-icon green">🏆</div>
    <div>
      <span>Best Score</span>
      <h2>{bestScore}</h2>
    </div>
  </div>

  <div className="student-stat-card">
    <div className="student-stat-icon blue">🎯</div>
    <div>
      <span>Average Accuracy</span>
      <h2>{averageAccuracy}%</h2>
    </div>
  </div>

</div>

        <div className="student-section-heading">
          <div>
            <h2>Previous Attempts</h2>
            <p>Your test performance and scores.</p>
          </div>

          <button
            className="student-view-all"
            onClick={fetchTestHistory}
          >
            Refresh ↻
          </button>
        </div>

        {historyLoading ? (
          <p className="student-info">Loading test history...</p>
        ) : historyError ? (
          <p className="student-info">{historyError}</p>
        ) : testHistory.length === 0 ? (
          <p className="student-info">
            You have not attempted any tests yet.
          </p>
        ) : (
          <div className="student-exam-grid">
            {testHistory.map((attempt) => (
              <div className="student-exam-card" key={attempt.id}>

                <h3>{attempt.tests?.title || 'Mock Test'}</h3>

                <p>Score: <strong>{attempt.score}</strong></p>
                <p>Correct: {attempt.correct}</p>
                <p>Wrong: {attempt.wrong}</p>
                <p>Attempted: {attempt.attempted}</p>
                <p>Unattempted: {attempt.unattempted}</p>
                <p>Accuracy: {attempt.accuracy}%</p>

                <p>
                  Date: {new Date(attempt.completed_at).toLocaleDateString('en-IN')}
                </p>

              </div>
            ))}
          </div>
        )}
        <div className="student-stat-card">
  <div className="student-stat-icon blue">🎯</div>
  <div>
    <span>Average Accuracy</span>
    <h2>{averageAccuracy}%</h2>
  </div>
</div>

      </section>

    </main>
  </div>
)}

{/* MY PROFILE */}
{page === 'profile' && (
  <div className="student-layout">

    <StudentSidebar
      activePage="profile"
      setPage={setPage}
      handleLogout={handleLogout}
    />

    <main className="student-main">

      <header className="student-header">
        <div>
          <span className="student-small-tag">
            STUDENT PORTAL
          </span>
          <h1>My Profile</h1>
          <p>Manage and view your account information.</p>
        </div>
      </header>

      <section className="student-exams-section">

        <div className="student-exam-card">
          <div className="student-avatar">👤</div>

          <h2>
            {user?.user_metadata?.full_name || 'Student'}
          </h2>

          <p>{user?.email || 'Email not available'}</p>

          <hr />

          <h3>Account Information</h3>

          <p>
            <strong>Full Name:</strong>{' '}
            {user?.user_metadata?.full_name || 'Not provided'}
          </p>

          <p>
            <strong>Email Address:</strong>{' '}
            {user?.email || 'Not available'}
          </p>

          <p>
            <strong>Account Status:</strong> Active
          </p>

          <p>
            <strong>Joined:</strong>{' '}
            {user?.created_at
              ? new Date(user.created_at).toLocaleDateString('en-IN')
              : 'Not available'}
          </p>

          <hr />

          <h3>Edit Profile</h3>

          <form onSubmit={handleSaveProfile}>
            <input
              type="text"
              placeholder="Enter your full name"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
            />

            <button type="submit" disabled={profileBusy}>
              {profileBusy ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          {profileMessage && (
            <p>{profileMessage}</p>
          )}

        </div>

      </section>

    </main>
  </div>
)}

    </div>
  );
}


export default App;