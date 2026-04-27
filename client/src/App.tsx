import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import StudentQuiz from "./pages/StudentQuiz";
import PublishQuestionBank from "./pages/PublishQuestionBank";
import QuestionBank from "./pages/QuestionBank";
import Dashboard from "@/pages/Dashboard";
import Classes from "@/pages/Classes";
import Assignments from "@/pages/Assignments";
import StudentProfile from "@/pages/StudentProfile";
import Questions from "@/pages/Questions";
import AIGrading from "@/pages/AIGrading";
import KnowledgeGraph from "@/pages/KnowledgeGraph";
import Analytics from "@/pages/Analytics";
import GenerateQuestions from "@/pages/GenerateQuestions";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import TeacherDashboard from "./pages/TeacherDashboard";
import StudentDashboard from "./pages/StudentDashboard";
import ClassDetail from "./pages/ClassDetail";
import AssignmentDetail from "./pages/AssignmentDetail";
import StudentFeedback from "./pages/StudentFeedback";
import TeacherEvaluation from "./pages/TeacherEvaluation";
import FeedbackAnalytics from "./pages/FeedbackAnalytics";
import AITutorPage from "./pages/AITutor";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/teacher-dashboard"} component={TeacherDashboard} />
      <Route path={"/student-dashboard"} component={StudentDashboard} />
      <Route path={"/classes"} component={Classes} />
      <Route path={"/classes/:classId"} component={ClassDetail} />
      <Route path={"/assignments"} component={Assignments} />
      <Route path={"/assignments/:assignmentId"} component={AssignmentDetail} />
      <Route path={"/profile"} component={StudentProfile} />
      <Route path={"/questions"} component={Questions} />
      <Route path={"/ai-grading"} component={AIGrading} />
      <Route path={"/knowledge-graph"} component={KnowledgeGraph} />
      <Route path={"/analytics"} component={Analytics} />
      <Route path={"/generate-questions"} component={GenerateQuestions} />
      <Route path={"/quiz"} component={StudentQuiz} />
      <Route path={"/publish-quiz"} component={PublishQuestionBank} />
      <Route path={"/question-bank"} component={QuestionBank} />
      <Route path={"/feedback/:classId"} component={StudentFeedback} />
      <Route path={"/evaluation/:classId"} component={TeacherEvaluation} />
      <Route path={"/feedback-analytics/:classId"} component={FeedbackAnalytics} />
      <Route path={"/ai-tutor"} component={AITutorPage} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
