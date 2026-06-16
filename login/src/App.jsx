import { useState } from "react";
import "./App.css";

function MountainSVG() {
  return (
    <svg
      className="mountains"
      viewBox="0 0 900 520"
      preserveAspectRatio="xMidYMax slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c8c8e8" />
          <stop offset="40%" stopColor="#a8b8d8" />
          <stop offset="100%" stopColor="#8888c8" />
        </linearGradient>
      </defs>
      <rect width="900" height="520" fill="url(#sky)" />

      {/* Far mountains */}
      <polygon
        points="0,520 0,260 120,180 240,290 320,200 430,100 560,240 640,160 760,280 900,200 900,520"
        fill="#4a3a8a"
        opacity="0.7"
      />
      {/* Mid mountains */}
      <polygon
        points="0,520 0,320 100,260 200,330 300,250 400,150 500,280 600,200 700,300 800,220 900,280 900,520"
        fill="#3a2a7a"
        opacity="0.85"
      />
      {/* Close mountains */}
      <polygon
        points="0,520 0,380 80,340 170,400 250,340 360,260 470,360 560,300 660,380 760,310 860,370 900,350 900,520"
        fill="#2a1a6a"
      />
      {/* Ground hills */}
      <polygon
        points="0,520 0,430 60,400 130,450 220,390 300,420 380,380 460,430 540,380 640,440 740,400 840,450 900,420 900,520"
        fill="#1a0e52"
      />
      <polygon
        points="0,520 0,460 40,450 100,480 180,440 280,470 380,440 460,475 560,440 660,480 760,445 860,475 900,460 900,520"
        fill="#100840"
        opacity="0.9"
      />

      {/* Trees left */}
      <g fill="#0a0525">
        <polygon points="80,520 80,455 90,430 100,455 100,520" />
        <polygon points="95,520 95,460 105,438 115,460 115,520" />
        <polygon points="110,520 110,450 120,425 130,450 130,520" />
        <polygon points="125,520 125,458 135,436 145,458 145,520" />
        <polygon points="140,520 140,452 150,428 160,452 160,520" />
      </g>

      {/* Trees right */}
      <g fill="#0a0525">
        <polygon points="600,520 600,460 610,438 620,460 620,520" />
        <polygon points="615,520 615,452 625,428 635,452 635,520" />
        <polygon points="630,520 630,458 640,436 650,458 650,520" />
        <polygon points="645,520 645,455 655,432 665,455 665,520" />
        <polygon points="660,520 660,450 670,426 680,450 680,520" />
      </g>

      {/* Clouds */}
      <path
        d="M260,80 Q290,60 310,80"
        stroke="rgba(255,255,255,0.25)"
        fill="none"
        strokeWidth="2"
      />
      <path
        d="M300,72 Q335,50 360,72"
        stroke="rgba(255,255,255,0.2)"
        fill="none"
        strokeWidth="2"
      />

      {/* Birds */}
      <ellipse cx="720" cy="90" rx="3" ry="1.5" fill="rgba(255,255,255,0.4)" />
      <ellipse cx="735" cy="82" rx="3" ry="1.5" fill="rgba(255,255,255,0.4)" />
      <ellipse cx="760" cy="75" rx="3" ry="1.5" fill="rgba(255,255,255,0.35)" />
    </svg>
  );
}

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = (e) => {
    e.preventDefault();
    alert(`Logging in as: ${email}`);
  };

  return (
    <div className="scene">
      <MountainSVG />

      <div className="card">
        <h1>Login</h1>

        <div className="field">
          <input
            type="email"
            placeholder="Email ID"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <span className="field-icon">✉</span>
        </div>

        <div className="field">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span
            className="field-icon clickable"
            onClick={() => setShowPassword(!showPassword)}
            title={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "🔓" : "🔒"}
          </span>
        </div>

        <div className="row">
          <label className="remember">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            Remember me
          </label>
          <a href="#" className="forgot">
            Forgot Password?
          </a>
        </div>

        <button className="btn-login" onClick={handleLogin}>
          Login
        </button>

        <p className="footer-text">
          Don't have an account? <a href="#">Register</a>
        </p>
      </div>
    </div>
  );
}