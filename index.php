<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MedPulse TN — Real-Time Outpatient Infrastructure & Health Portal</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body class="min-h-screen flex flex-col justify-between bg-card text-main antialiased">

  <!-- ANTI-GRAVITY GLASSMORPHIC PRELOADER -->
  <div id="app-preloader">
    <div class="floating-logo flex flex-col items-center gap-3">
      <div class="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-500/40 flex items-center justify-center font-extrabold text-emerald-400 text-2xl shadow-2xl">
        M
      </div>
      <span class="text-xl font-extrabold text-main tracking-tight">MedPulse<span class="text-emerald-400">.TN</span></span>
      <span class="text-xs text-muted font-mono tracking-widest uppercase animate-pulse">Initializing Live Infrastructure...</span>
    </div>
  </div>

  <!-- INDEPENDENT FAIL-SAFE PRELOADER ENGINE (ZERO DEPENDENCY ON APP.JS) -->
  <script>
    (function() {
      console.log('[PRELOADER DEBUG] Independent fallback preloader engine initialized');
      function safeHidePreloader() {
        try {
          var p = document.getElementById('app-preloader');
          if (p && p.style.display !== 'none') {
            console.log('[PRELOADER DEBUG] Dismissing preloader via independent script');
            p.classList.add('fade-out');
            p.style.opacity = '0';
            p.style.visibility = 'hidden';
            p.style.pointerEvents = 'none';
            p.style.display = 'none';
            setTimeout(function() {
              if (p) p.style.display = 'none';
            }, 300);
          }
        } catch (e) {
          console.error('[PRELOADER DEBUG] Independent preloader error:', e);
        }
      }

      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        setTimeout(safeHidePreloader, 100);
      } else {
        document.addEventListener('DOMContentLoaded', function() {
          console.log('[PRELOADER DEBUG] DOMContentLoaded fired (independent script)');
          setTimeout(safeHidePreloader, 100);
        });
      }

      window.addEventListener('load', function() {
        safeHidePreloader();
      });

      // Ultimate independent Watchdog Timer (800ms fallback)
      setTimeout(function() {
        console.log('[PRELOADER DEBUG] Independent watchdog timer triggered');
        safeHidePreloader();
      }, 800);
    })();
  </script>

  <!-- PROFESSIONAL STICKY TOP NAVIGATION (72px HEIGHT) -->
  <header class="sticky top-0 z-40 h-[72px] border-b border-theme bg-card/95 backdrop-blur-md px-4 md:px-8 flex items-center justify-between shadow-sm">
    <div class="page-container flex items-center justify-between w-full">
      
      <!-- BRAND LOGO -->
      <a href="index.php" class="flex items-center gap-3 group">
        <div class="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center font-extrabold text-emerald-400 text-xl shadow-sm group-hover:scale-105 transition-transform">
          M
        </div>
        <div class="flex flex-col">
          <div class="flex items-center gap-2">
            <span class="text-xl font-extrabold tracking-tight text-main">MedPulse<span class="text-emerald-400">.TN</span></span>
            <span class="hidden sm:inline-block text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold border border-emerald-500/20 uppercase tracking-wider">Statewide Portal</span>
          </div>
          <span class="text-[11px] text-muted hidden md:inline-block">Real-Time Outpatient Infrastructure</span>
        </div>
      </a>

      <!-- MAIN NAVIGATION LINKS & UTILITIES -->
      <div class="flex items-center gap-2 md:gap-3">
        <nav id="private-nav-links" class="hidden lg:flex items-center gap-1.5 border-r border-theme pr-4 mr-1">
          <button onclick="openPatientAppointmentsModal()" title="My Booked Appointments" class="px-3.5 py-2 rounded-xl text-xs font-semibold text-main hover:bg-input transition-colors flex items-center gap-2">
            <i class="fa-solid fa-calendar-check text-blue-400"></i>
            <span>Appointments</span>
          </button>

          <button onclick="openPatientMedicinesModal()" title="My Medicines Tracker" class="px-3.5 py-2 rounded-xl text-xs font-semibold text-main hover:bg-input transition-colors flex items-center gap-2">
            <i class="fa-solid fa-pills text-purple-400"></i>
            <span>Medicines</span>
          </button>

          <button onclick="openPatientDocumentsModal()" title="My Vault" class="px-3.5 py-2 rounded-xl text-xs font-semibold text-main hover:bg-input transition-colors flex items-center gap-2">
            <i class="fa-solid fa-folder-open text-blue-400"></i>
            <span>My Vault</span>
          </button>

          <button onclick="openPatientProfileModal()" title="My Profile" class="px-3.5 py-2 rounded-xl text-xs font-semibold text-main hover:bg-input transition-colors flex items-center gap-2">
            <i class="fa-solid fa-user-doctor text-red-400"></i>
            <span>My Profile</span>
          </button>

          <button onclick="openPatientTokensModal()" title="My Tokens" class="px-3.5 py-2 rounded-xl text-xs font-semibold text-main hover:bg-input transition-colors flex items-center gap-2">
            <i class="fa-solid fa-ticket text-emerald-400"></i>
            <span>My Tokens</span>
          </button>
        </nav>

        <!-- UTILITY ICONS, AUTH BUTTONS & USER DROPDOWN -->
        <div class="flex items-center gap-2">
          <button id="nav-notif-btn" onclick="openPatientNotificationsModal()" title="View Notifications" class="relative hidden w-10 h-10 rounded-xl border border-theme bg-input/50 hover:bg-input text-main transition-colors flex items-center justify-center text-sm">
            <i class="fa-solid fa-bell text-blue-400"></i>
            <span class="notif-badge-count hidden absolute -top-1 -right-1 bg-red-500 text-white font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center border border-card shadow-sm animate-pulse">0</span>
          </button>

          <a href="map.php" title="Emergency Map" class="w-10 h-10 rounded-xl border border-theme bg-input/50 hover:bg-input text-main transition-colors flex items-center justify-center text-sm">
            <i class="fa-solid fa-map-location-dot text-emerald-400"></i>
          </a>

          <button onclick="toggleTheme()" title="Toggle Light/Dark Theme" class="w-10 h-10 rounded-xl border border-theme bg-input/50 hover:bg-input text-main transition-colors flex items-center justify-center text-sm">
            <span class="theme-icon-symbol"><i class="fa-solid fa-moon"></i></span>
          </button>

          <!-- PUBLIC AUTHENTICATION BUTTONS (VISIBLE WHEN NOT LOGGED IN) -->
          <div id="nav-auth-buttons" class="flex items-center gap-2">
            <a href="login.html" class="px-3.5 py-2 rounded-xl border border-theme bg-input/60 hover:bg-input text-main text-xs font-bold transition-all flex items-center gap-1.5">
              <i class="fa-solid fa-right-to-bracket text-emerald-400"></i>
              <span>Log In</span>
            </a>
            <a href="signup.html" class="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs transition-all shadow-md flex items-center gap-1.5">
              <i class="fa-solid fa-user-plus"></i>
              <span>Create Account</span>
            </a>
          </div>

          <!-- USER ACCOUNT DROPDOWN (VISIBLE WHEN LOGGED IN) -->
          <div class="relative hidden" id="user-profile-menu">
            <button onclick="toggleUserDropdown()" title="Account Profile" class="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-theme bg-input/60 hover:bg-input transition-colors">
              <div class="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-extrabold text-xs flex items-center justify-center" id="nav-user-avatar">
                U
              </div>
              <span class="text-xs font-bold text-main max-w-[100px] truncate hidden sm:inline-block" id="nav-user-name">Patient User</span>
              <i class="fa-solid fa-chevron-down text-[10px] text-muted"></i>
            </button>

            <div id="user-dropdown-menu" class="hidden absolute right-0 mt-2 w-64 rounded-2xl bg-card border border-theme shadow-2xl p-4 z-50 space-y-3">
              <div class="border-b border-theme pb-3">
                <p class="font-extrabold text-sm text-main" id="dropdown-user-name">Patient User</p>
                <p class="text-xs text-muted font-mono truncate" id="dropdown-user-email">user@example.com</p>
              </div>
              <div class="space-y-1 text-xs font-semibold">
                <button onclick="openPatientProfileModal(); closeUserDropdown();" class="w-full text-left px-3 py-2 rounded-xl hover:bg-input text-main flex items-center gap-2">
                  <i class="fa-solid fa-user-doctor text-red-400"></i> My Health Profile
                </button>
                <button onclick="openPatientAppointmentsModal(); closeUserDropdown();" class="w-full text-left px-3 py-2 rounded-xl hover:bg-input text-main flex items-center gap-2">
                  <i class="fa-solid fa-calendar-check text-blue-400"></i> My Appointments
                </button>
                <button onclick="openPatientDocumentsModal(); closeUserDropdown();" class="w-full text-left px-3 py-2 rounded-xl hover:bg-input text-main flex items-center gap-2">
                  <i class="fa-solid fa-folder-open text-blue-400"></i> My Medical Vault
                </button>
              </div>
              <div class="border-t border-theme pt-3">
                <button onclick="logout()" class="w-full px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 font-extrabold text-xs transition-colors flex items-center justify-center gap-2">
                  <i class="fa-solid fa-right-from-bracket"></i> Logout
                </button>
              </div>
            </div>
          </div>

          <button onclick="openSidebar()" title="Open Navigation Menu" class="w-10 h-10 rounded-xl border border-theme bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors flex items-center justify-center text-sm">
            <i class="fa-solid fa-bars"></i>
          </button>
        </div>
      </div>
    </div>
  </header>

  <!-- MAIN APPLICATION CONTENT -->
  <main id="main-content" class="w-full max-w-full min-w-0 flex-1 overflow-x-clip">
    <div class="page-container">

      <!-- 2-COLUMN HERO / WELCOME SECTION -->
      <section class="py-8 md:py-12 border-b border-theme/40">
        <div class="hero-grid">
          
          <!-- LEFT HERO CONTENT -->
          <div class="space-y-5">
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Tamil Nadu Statewide Health Infrastructure
            </div>

            <h1 class="text-3xl sm:text-4xl md:text-5xl font-extrabold text-main tracking-tight leading-tight">
              Synchronizing Outpatient Demand with <span class="text-emerald-400">Clinical Presence</span>
            </h1>

            <p class="text-muted text-sm sm:text-base leading-relaxed max-w-2xl">
              An integrated, DPDPA 2023 compliant healthcare data network connecting rural patients along major highway corridors with real-time OPD cabin verification, emergency trauma clinics, and regional blood bank unit availability.
            </p>

            <!-- PRIMARY ACTION CTAs -->
            <div class="flex flex-wrap items-center gap-3.5 pt-2">
              <button onclick="triggerService('appointment')" class="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-sm transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2">
                <i class="fa-solid fa-calendar-plus"></i>
                <span>Book OPD Appointment</span>
              </button>

              <a href="doctors.html" class="px-6 py-3 rounded-xl bg-card border border-theme hover:border-emerald-500/40 text-main font-bold text-sm transition-all flex items-center gap-2">
                <i class="fa-solid fa-user-doctor text-emerald-400"></i>
                <span>Find Doctors</span>
              </a>

              <a href="map.php" class="px-5 py-3 rounded-xl bg-input/60 border border-theme hover:border-blue-500/40 text-main font-bold text-sm transition-all flex items-center gap-2">
                <i class="fa-solid fa-map-location-dot text-blue-400"></i>
                <span>Explore Nearby Services</span>
              </a>
            </div>
          </div>

          <!-- RIGHT HERO: FIND NEARBY HEALTH SERVICES CARD -->
          <div class="bg-card border border-theme rounded-3xl p-6 shadow-2xl space-y-5 relative overflow-hidden anti-gravity-card">
            
            <!-- CARD HEADER & STATUS BADGE -->
            <div class="flex items-start justify-between border-b border-theme pb-4">
              <div class="space-y-1">
                <div class="flex items-center gap-2">
                  <span class="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-sm border border-emerald-500/30">
                    <i class="fa-solid fa-location-dot"></i>
                  </span>
                  <h3 class="font-extrabold text-main text-base tracking-tight">Find Nearby Health Services</h3>
                </div>
                <p class="text-xs text-muted">Locate essential healthcare services near you</p>
              </div>
              <span class="px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                LOCATION READY
              </span>
            </div>

            <!-- 6 HEALTHCARE SERVICE SHORTCUTS (2-COLUMN GRID) -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <!-- 1. Nearby Hospitals -->
              <a href="map.php?type=hospital" class="p-3.5 rounded-2xl bg-input/40 border border-theme/60 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all group flex items-start gap-3 shadow-sm">
                <div class="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-sm font-bold border border-emerald-500/30 group-hover:scale-110 transition-transform shrink-0">
                  <i class="fa-solid fa-hospital"></i>
                </div>
                <div class="min-w-0">
                  <h4 class="font-extrabold text-main text-xs group-hover:text-emerald-400 transition-colors">Nearby Hospitals</h4>
                  <p class="text-[11px] text-muted line-clamp-1 mt-0.5">Hospitals & specialty care</p>
                </div>
              </a>

              <!-- 2. Blood Banks -->
              <a href="blood_bank.php" class="p-3.5 rounded-2xl bg-input/40 border border-theme/60 hover:border-red-500/50 hover:bg-red-500/5 transition-all group flex items-start gap-3 shadow-sm">
                <div class="w-9 h-9 rounded-xl bg-red-500/15 text-red-400 flex items-center justify-center text-sm font-bold border border-red-500/30 group-hover:scale-110 transition-transform shrink-0">
                  <i class="fa-solid fa-droplet"></i>
                </div>
                <div class="min-w-0">
                  <h4 class="font-extrabold text-main text-xs group-hover:text-red-400 transition-colors">Blood Banks</h4>
                  <p class="text-[11px] text-muted line-clamp-1 mt-0.5">Check blood availability</p>
                </div>
              </a>

              <!-- 3. Medical Shops -->
              <a href="map.php?type=pharmacy" class="p-3.5 rounded-2xl bg-input/40 border border-theme/60 hover:border-purple-500/50 hover:bg-purple-500/5 transition-all group flex items-start gap-3 shadow-sm">
                <div class="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center text-sm font-bold border border-purple-500/30 group-hover:scale-110 transition-transform shrink-0">
                  <i class="fa-solid fa-pills"></i>
                </div>
                <div class="min-w-0">
                  <h4 class="font-extrabold text-main text-xs group-hover:text-purple-400 transition-colors">Medical Shops</h4>
                  <p class="text-[11px] text-muted line-clamp-1 mt-0.5">Nearby pharmacies</p>
                </div>
              </a>

              <!-- 4. Diagnostic Centers -->
              <a href="map.php?type=diagnostic" class="p-3.5 rounded-2xl bg-input/40 border border-theme/60 hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group flex items-start gap-3 shadow-sm">
                <div class="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center text-sm font-bold border border-blue-500/30 group-hover:scale-110 transition-transform shrink-0">
                  <i class="fa-solid fa-microscope"></i>
                </div>
                <div class="min-w-0">
                  <h4 class="font-extrabold text-main text-xs group-hover:text-blue-400 transition-colors">Diagnostic Centers</h4>
                  <p class="text-[11px] text-muted line-clamp-1 mt-0.5">Labs & diagnostic services</p>
                </div>
              </a>

              <!-- 5. Emergency Care -->
              <a href="map.php?type=emergency" class="p-3.5 rounded-2xl bg-input/40 border border-theme/60 hover:border-amber-500/50 hover:bg-amber-500/5 transition-all group flex items-start gap-3 shadow-sm">
                <div class="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center text-sm font-bold border border-amber-500/30 group-hover:scale-110 transition-transform shrink-0">
                  <i class="fa-solid fa-truck-medical"></i>
                </div>
                <div class="min-w-0">
                  <h4 class="font-extrabold text-main text-xs group-hover:text-amber-400 transition-colors">Emergency Care</h4>
                  <p class="text-[11px] text-muted line-clamp-1 mt-0.5">24/7 emergency facilities</p>
                </div>
              </a>

              <!-- 6. Find Doctors -->
              <a href="doctors.html" class="p-3.5 rounded-2xl bg-input/40 border border-theme/60 hover:border-teal-500/50 hover:bg-teal-500/5 transition-all group flex items-start gap-3 shadow-sm">
                <div class="w-9 h-9 rounded-xl bg-teal-500/15 text-teal-400 flex items-center justify-center text-sm font-bold border border-teal-500/30 group-hover:scale-110 transition-transform shrink-0">
                  <i class="fa-solid fa-user-doctor"></i>
                </div>
                <div class="min-w-0">
                  <h4 class="font-extrabold text-main text-xs group-hover:text-teal-400 transition-colors">Find Doctors</h4>
                  <p class="text-[11px] text-muted line-clamp-1 mt-0.5">Doctors near your location</p>
                </div>
              </a>
            </div>

            <!-- BOTTOM PRIMARY CTA -->
            <div class="pt-3 border-t border-theme">
              <a href="map.php" class="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2">
                <i class="fa-solid fa-map-location-dot text-sm"></i>
                <span>Open Health Services Map</span>
              </a>
            </div>

          </div>

        </div>
      </section>

      <!-- COMPACT 6-COLUMN QUICK ACTION GRID (PATIENT-ONLY SECTION) -->
      <section id="quick-actions-section" class="py-8 border-b border-theme/40 hidden">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xs uppercase font-extrabold tracking-wider text-muted flex items-center gap-2">
            <i class="fa-solid fa-bolt text-emerald-400"></i>
            <span>Quick Action Shortcuts</span>
          </h2>
          <span class="text-[11px] text-muted">One-click portal access</span>
        </div>

        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <button onclick="triggerService('appointment')" class="p-4 rounded-xl bg-card border border-theme hover:border-emerald-500/40 hover:bg-input/60 transition-all text-left group shadow-sm flex flex-col justify-between">
            <span class="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-sm mb-3 group-hover:scale-110 transition-transform">📅</span>
            <div>
              <h3 class="font-extrabold text-xs text-main">Book Appt</h3>
              <p class="text-[10px] text-muted mt-0.5">Schedule OPD ticket</p>
            </div>
          </button>

          <a href="doctors.html" class="p-4 rounded-xl bg-card border border-theme hover:border-blue-500/40 hover:bg-input/60 transition-all text-left group shadow-sm flex flex-col justify-between">
            <span class="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center text-sm mb-3 group-hover:scale-110 transition-transform">🩺</span>
            <div>
              <h3 class="font-extrabold text-xs text-main">Find Doctors</h3>
              <p class="text-[10px] text-muted mt-0.5">Live OPD cabin status</p>
            </div>
          </a>

          <button onclick="openPatientDocumentsModal()" class="p-4 rounded-xl bg-card border border-theme hover:border-blue-500/40 hover:bg-input/60 transition-all text-left group shadow-sm flex flex-col justify-between">
            <span class="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center text-sm mb-3 group-hover:scale-110 transition-transform">📄</span>
            <div>
              <h3 class="font-extrabold text-xs text-main">My Vault</h3>
              <p class="text-[10px] text-muted mt-0.5">Medical records</p>
            </div>
          </button>

          <button onclick="openPatientMedicinesModal()" class="p-4 rounded-xl bg-card border border-theme hover:border-purple-500/40 hover:bg-input/60 transition-all text-left group shadow-sm flex flex-col justify-between">
            <span class="w-8 h-8 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center text-sm mb-3 group-hover:scale-110 transition-transform">💊</span>
            <div>
              <h3 class="font-extrabold text-xs text-main">Medicines</h3>
              <p class="text-[10px] text-muted mt-0.5">Dose reminders</p>
            </div>
          </button>

          <button onclick="openPatientTokensModal()" class="p-4 rounded-xl bg-card border border-theme hover:border-emerald-500/40 hover:bg-input/60 transition-all text-left group shadow-sm flex flex-col justify-between">
            <span class="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-sm mb-3 group-hover:scale-110 transition-transform">🎫</span>
            <div>
              <h3 class="font-extrabold text-xs text-main">My Tokens</h3>
              <p class="text-[10px] text-muted mt-0.5">Saved OP slips</p>
            </div>
          </button>

          <button onclick="openPatientNotificationsModal()" class="p-4 rounded-xl bg-card border border-theme hover:border-blue-500/40 hover:bg-input/60 transition-all text-left group shadow-sm flex flex-col justify-between">
            <span class="w-8 h-8 rounded-lg bg-blue-500/15 text-blue-400 flex items-center justify-center text-sm mb-3 group-hover:scale-110 transition-transform">🔔</span>
            <div>
              <h3 class="font-extrabold text-xs text-main">Notifications</h3>
              <p class="text-[10px] text-muted mt-0.5">System updates</p>
            </div>
          </button>
        </div>
      </section>

      <!-- PATIENT DASHBOARD SECTION (DYNAMICALLY RENDERED BY APP.JS INTO 5 CATEGORIZED GROUPS) -->
      <section id="patient-health-dashboard" class="py-8"></section>

      <!-- PRACTITIONER REGISTRATION BANNER (PUBLIC CONTENT) -->
      <section id="practitioner-registration-banner" class="my-8 md:my-10">
        <div class="bg-gradient-to-r from-emerald-950/40 via-card to-card border border-emerald-500/30 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden anti-gravity-card flex flex-col md:flex-row md:items-center justify-between gap-6">
          
          <!-- LEFT CONTENT: ICON & TEXT -->
          <div class="flex items-start gap-4">
            <div class="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center text-2xl font-bold shrink-0 shadow-sm">
              <i class="fa-solid fa-user-doctor"></i>
            </div>
            <div class="space-y-1">
              <h3 class="font-extrabold text-main text-base md:text-lg tracking-tight leading-snug">
                Are you a Doctor, Specialist, or Locum Practitioner?
              </h3>
              <p class="text-xs md:text-sm text-muted leading-relaxed max-w-2xl">
                Register your ABDM HPR & TNMC credentials for hospital placement across 38 TN Districts
              </p>
            </div>
          </div>

          <!-- RIGHT ACTION BUTTON -->
          <div class="shrink-0 pt-2 md:pt-0">
            <a href="doctor_register.php" class="w-full md:w-auto px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs md:text-sm transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-2 group">
              <span>Register Details</span>
              <i class="fa-solid fa-arrow-up-right-from-square text-xs group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"></i>
            </a>
          </div>

        </div>
      </section>

      <!-- HEALTHCARE INFRASTRUCTURE & PLATFORM INFORMATION SECTION (PUBLIC CONTENT) -->
      <section id="public-infra-section" class="py-12 border-t border-theme/40 my-8">
        
        <div class="text-center max-w-3xl mx-auto mb-10">
          <span class="text-xs uppercase font-extrabold tracking-wider text-emerald-400 mb-2 block">State Infrastructure</span>
          <h2 class="text-2xl md:text-3xl font-extrabold text-main tracking-tight">Public Health Services & Infrastructure Data</h2>
          <p class="text-muted text-xs md:text-sm mt-2">
            Real-time outpatient infrastructure mapping for Tamil Nadu primary healthcare clinics and hospital networks.
          </p>
        </div>

        <!-- MODULE LAUNCH CARDS -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <a href="doctors.html" class="bg-card/60 border border-theme p-6 rounded-2xl hover:border-emerald-500/40 transition-all shadow-md block">
            <div class="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xl mb-4">🩺</div>
            <h3 class="font-extrabold text-main text-base mb-1">Doctor Availability Directory</h3>
            <p class="text-xs text-muted leading-relaxed">Verify live cabin presence before undertaking long-distance highway travel.</p>
          </a>

          <a href="map.php" class="bg-card/60 border border-theme p-6 rounded-2xl hover:border-blue-500/40 transition-all shadow-md block">
            <div class="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-xl mb-4">🗺️</div>
            <h3 class="font-extrabold text-main text-base mb-1">Emergency GIS Map</h3>
            <p class="text-xs text-muted leading-relaxed">Locate 24/7 emergency trauma centers, primary health centers, and specialty hospitals.</p>
          </a>

          <a href="blood_bank.php" class="bg-card/60 border border-theme p-6 rounded-2xl hover:border-red-500/40 transition-all shadow-md block">
            <div class="w-10 h-10 rounded-xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-xl mb-4">🩸</div>
            <h3 class="font-extrabold text-main text-base mb-1">Blood Stock Inventory</h3>
            <p class="text-xs text-muted leading-relaxed">Track regional blood unit availability across public blood banks in real-time.</p>
          </a>
        </div>

        <!-- THEORY & SYSTEM DETAILS -->
        <div class="space-y-6">
          <div class="bg-card/40 border border-theme/60 p-8 rounded-2xl shadow-sm">
            <h3 class="text-lg font-extrabold text-main mb-3">1. Public Health Challenge: Asymmetric Travel Risk</h3>
            <p class="text-muted text-xs md:text-sm leading-relaxed mb-3">
              Approximately 70% of healthcare utilization in India operates at the primary care level, yet specialized clinical expertise remains concentrated in tertiary urban centers such as RGGGH Chennai, Salem Government Medical College, and Madurai Medical College Hospital.
            </p>
            <p class="text-muted text-xs md:text-sm leading-relaxed">
              Rural families residing along major transit corridors—such as the 340 km Salem-to-Chennai transit—frequently travel without verified information regarding specialist availability. MedPulse TN eliminates travel uncertainty through physical desk verification.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-card/40 border border-theme/60 p-6 rounded-2xl shadow-sm">
              <div class="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold mb-3">🛡️</div>
              <h4 class="text-base font-extrabold text-main mb-2">Nurse-Proxy Workflow & DPDPA 2023</h4>
              <p class="text-muted text-xs leading-relaxed">
                MedPulse TN shifts status logging entirely to authorized Nurse-Proxy desks, updating presence states (`IN CABIN`, `EMERGENCY / OT`, `OFF DUTY`) without processing clinician biometric data under DPDPA 2023 guidelines.
              </p>
            </div>

            <div class="bg-card/40 border border-theme/60 p-6 rounded-2xl shadow-sm">
              <div class="w-9 h-9 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold mb-3">🤝</div>
              <h4 class="text-base font-extrabold text-main mb-2">State Ecosystem Alignment</h4>
              <ul class="text-muted text-xs space-y-1.5 list-disc pl-4">
                <li><strong>Nalam TN:</strong> Capital mobilization for hospital infrastructure funding.</li>
                <li><strong>Nalam AI:</strong> Conversational WhatsApp pre-registration and OP ticket generation.</li>
                <li><strong>MedPulse TN:</strong> Physical desk verification layer preventing unnecessary transit.</li>
              </ul>
            </div>
          </div>
        </div>

      </section>

      <!-- FOOTER -->
      <footer class="border-t border-theme/60 py-8 text-center text-xs text-muted">
        <p>MedPulse TN — Real-Time Outpatient Infrastructure · DPDPA 2023 Compliant</p>
        <p class="text-[11px] text-muted/70 mt-1">Statewide Public Health Information Portal · Government of Tamil Nadu</p>
      </footer>

    </div>
  </main>

  <!-- INDEPENDENT SIDEBAR BACKDROP OVERLAY -->
  <div id="sidebar-overlay" onclick="closeSidebar()" class="sidebar-backdrop"></div>

  <!-- INDEPENDENT RIGHT SLIDING SIDEBAR DRAWER (☰) -->
  <aside id="sidebar" class="bg-card border-l border-theme p-6 flex flex-col justify-between shadow-2xl overflow-y-auto">
    <div>
      <div class="flex items-center justify-between border-b border-theme pb-4 mb-6">
        <h3 class="font-extrabold text-base text-main tracking-tight">MedPulse TN Menu</h3>
        <button onclick="closeSidebar()" class="p-1.5 rounded-lg text-muted hover:text-main">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="space-y-6">
        <!-- DISCOVER -->
        <div>
          <p class="text-[11px] font-extrabold uppercase text-emerald-400 tracking-wider mb-2">🌐 Discover</p>
          <div class="space-y-1 text-sm font-semibold">
            <a href="index.php" onclick="closeSidebar()" class="drawer-item">Home</a>
            <a href="doctors.html" class="drawer-item">Doctor Directory</a>
            <a href="map.php" class="drawer-item">
              <span>Live Map 🟢</span>
              <span class="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">24/7</span>
            </a>
            <a href="blood_bank.php" class="drawer-item">
              <span>Blood Bank Stock</span>
              <span class="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full font-bold">UNITS</span>
            </a>
          </div>
        </div>

        <!-- PATIENT SERVICES -->
        <div id="sidebar-patient-services" class="hidden">
          <p class="text-[11px] font-extrabold uppercase text-emerald-400 tracking-wider mb-2">⚡ Patient Services</p>
          <div class="space-y-1 text-sm font-semibold">
            <button onclick="triggerService('appointment')" class="drawer-item">Book Appointment</button>
            <button onclick="openPatientProfileModal()" class="drawer-item w-full text-left flex items-center justify-between text-red-400 font-bold">
              <span>❤️ My Health Profile</span>
              <span class="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full font-bold">PROFILE</span>
            </button>
            <button onclick="openPatientMedicinesModal()" class="drawer-item w-full text-left flex items-center justify-between text-purple-400 font-bold">
              <span>💊 My Medicines Tracker</span>
              <span class="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-full font-bold">TRACKER</span>
            </button>
            <button onclick="openPatientDocumentsModal()" class="drawer-item w-full text-left flex items-center justify-between text-blue-400 font-bold">
              <span>📄 My Medical Documents</span>
              <span class="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full font-bold">VAULT</span>
            </button>
            <button onclick="openPatientAppointmentsModal()" class="drawer-item w-full text-left flex items-center justify-between text-blue-400 font-bold">
              <span>📅 My Booked Appointments</span>
              <span class="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full font-bold">SAVED</span>
            </button>
            <a href="queue.php" class="drawer-item">Live OPD Queue Status</a>
            <a href="telemedicine.php" class="drawer-item">Telemedicine Portal</a>
            <button onclick="openPatientTokensModal()" class="drawer-item w-full text-left flex items-center justify-between text-emerald-400 font-bold">
              <span>🎫 My Saved OP Tokens</span>
              <span class="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">SAVED</span>
            </button>
            <button onclick="openPatientNotificationsModal()" class="drawer-item w-full text-left flex items-center justify-between text-blue-400 font-bold">
              <span>🔔 My Notifications</span>
              <span class="notif-badge-count hidden bg-red-500 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full border border-card">0</span>
            </button>
            <button onclick="openPatientAuditLogModal()" class="drawer-item w-full text-left flex items-center justify-between text-purple-400 font-bold">
              <span>🧾 My Data Activity Log</span>
              <span class="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-full font-bold">AUDIT</span>
            </button>
            <button onclick="openPatientDataChangeInsightsModal()" class="drawer-item w-full text-left flex items-center justify-between text-purple-400 font-bold">
              <span>📊 My Change Insights</span>
              <span class="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-full font-bold">INSIGHTS</span>
            </button>
            <button onclick="openPatientActivityReportModal()" class="drawer-item w-full text-left flex items-center justify-between text-purple-400 font-bold">
              <span>📄 My Activity Report</span>
              <span class="text-[10px] bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded-full font-bold">REPORT</span>
            </button>
          </div>
        </div>

        <!-- PRACTITIONER HUB -->
        <div id="sidebar-practitioner-hub" class="hidden">
          <p class="text-[11px] font-extrabold uppercase text-emerald-400 tracking-wider mb-2">🩺 Practitioner Hub</p>
          <div class="space-y-1 text-sm font-semibold">
            <a href="doctor_register.php" class="drawer-item">👨‍⚕️ Doctor Onboarding Portal</a>
            <a href="login.php" class="drawer-item bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold mb-1">
              <span>⚙️ Admin & Staff Portal</span>
            </a>
            <a href="hpr.php" class="drawer-item mt-1">About HPR Verification</a>
          </div>
        </div>

        <!-- PLATFORM -->
        <div>
          <p class="text-[11px] font-extrabold uppercase text-emerald-400 tracking-wider mb-2">⚙️ Platform</p>
          <div class="space-y-1 text-sm font-semibold">
            <button onclick="triggerService('emergency')" class="drawer-item danger-item text-red-400 font-bold">Emergency Help (24/7)</button>
            <button onclick="triggerService('support')" class="drawer-item">Contact Support</button>
          </div>
        </div>
      </div>
    </div>

    <div class="border-t border-theme pt-4 mt-6 text-center text-xs text-muted">
      <p>MedPulse TN · Public Health Platform</p>
    </div>
  </aside>

  <script src="./app.js"></script>
</body>
</html>