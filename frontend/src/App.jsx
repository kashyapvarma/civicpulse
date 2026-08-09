import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ReportIssue from "./pages/ReportIssue";
import MyReports from "./pages/MyReports";
import Dashboard from "./pages/Dashboard";
import IssueDetail from "./pages/IssueDetail";

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/report" element={<ReportIssue />} />
          <Route path="/my-reports" element={<MyReports />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/issue/:id" element={<IssueDetail />} />
        </Routes>
      </main>
      <footer className="border-t border-line py-6 text-center text-xs text-slate">
        CivicPulse — built for Hack Devengers 1.0
      </footer>
    </div>
  );
}
