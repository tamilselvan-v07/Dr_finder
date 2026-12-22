<?php
$dest = $_GET['dest'] ?? '';
$dest_lat = $_GET['lat'] ?? null;
$dest_lon = $_GET['lon'] ?? null;
?>
<!DOCTYPE html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MedPulse.GIS – Tamil Nadu Statewide Medical Facility Map</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body class="min-h-screen flex flex-col justify-between bg-card text-main antialiased">

  <script src="./app.js"></script>

  <!-- TOP HEADER NAVBAR -->
  <header class="sticky top-0 z-40 border-b border-theme bg-card/95 backdrop-blur-md px-4 md:px-8 py-3.5 shadow-sm">
    <div class="max-w-7xl mx-auto flex items-center justify-between">
      
      <!-- BRAND & EMBEDDED GIS BADGE -->
      <a href="index.php" class="flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center font-extrabold text-emerald-400 text-xl shadow-sm">
          <i class="fa-solid fa-map-location-dot"></i>
        </div>
        <div class="flex flex-col">
          <div class="flex items-center gap-2">
            <span class="text-xl font-extrabold tracking-tight text-main">MedPulse<span class="text-emerald-400">.GIS</span></span>
            <span class="text-[10px] bg-red-500/10 text-red-400 px-2.5 py-0.5 rounded-full font-bold border border-red-500/20 uppercase tracking-wider">24/7 TRAUMA & OPD</span>
          </div>
          <span class="text-[11px] text-muted hidden sm:inline-block">Statewide Healthcare Infrastructure Directory</span>
        </div>
      </a>

      <!-- HEADER ACTION SHORTCUTS -->
      <div class="flex items-center gap-2.5">
        <button onclick="triggerService('emergency')" class="px-3.5 py-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs font-extrabold transition-all flex items-center gap-1.5">
          <i class="fa-solid fa-phone-volume"></i>
          <span class="hidden sm:inline">108 Emergency</span>
        </button>

        <button onclick="openVerifiedDataModal()" class="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 text-xs font-extrabold transition-all flex items-center gap-1.5">
          <i class="fa-solid fa-circle-check"></i>
          <span>✓ VERIFIED DATA</span>
        </button>

        <!-- PUBLIC AUTH BUTTONS (LOGGED OUT) -->
        <div id="nav-auth-buttons" class="flex items-center gap-2">
          <a href="login.html" class="px-3 py-1.5 rounded-xl border border-theme text-main hover:bg-input text-xs font-extrabold transition-all">Log In</a>
          <a href="signup.html" class="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs transition-all shadow-sm">Create Account</a>
        </div>

        <button onclick="toggleTheme()" title="Toggle Light/Dark Theme" class="w-9 h-9 icon-btn-reactive text-sm flex items-center justify-center">
          <span class="theme-icon-symbol"><i class="fa-solid fa-moon"></i></span>
        </button>

        <button onclick="openSidebar()" title="Open Menu Drawer" class="w-9 h-9 icon-btn-reactive text-sm md:hidden">
          <i class="fa-solid fa-bars"></i>
        </button>
      </div>
    </div>
  </header>

  <!-- MAIN GIS WORKSPACE LAYOUT -->
  <div class="flex-1 flex max-w-7xl w-full mx-auto p-4 md:p-6 gap-6 relative">
    
    <!-- DESKTOP LEFT GIS CATEGORY SIDEBAR -->
    <aside class="hidden md:flex flex-col w-64 flex-shrink-0 bg-card border border-theme/80 rounded-3xl p-5 shadow-xl space-y-6">
      <div class="space-y-1">
        <h3 class="text-xs font-extrabold uppercase tracking-wider text-emerald-400">GIS Infrastructure Map</h3>
        <p class="text-[11px] text-muted">Filter healthcare facility layers across all 38 districts.</p>
      </div>

      <nav class="space-y-1 text-xs font-bold text-muted">
        <button onclick="filterGisCategory('all')" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-input hover:text-main transition-all text-left">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-layer-group text-emerald-400"></i>
            <span>All Facilities</span>
          </div>
        </button>
        <button onclick="filterGisCategory('hospitals')" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-input hover:text-main transition-all text-left">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-hospital text-emerald-400"></i>
            <span>Hospitals & MC</span>
          </div>
        </button>
        <button onclick="filterGisCategory('diagnostics')" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-input hover:text-main transition-all text-left">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-vial-virus text-purple-400"></i>
            <span>Diagnostic Centres</span>
          </div>
        </button>
        <button onclick="filterGisCategory('pharmacies')" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-input hover:text-main transition-all text-left">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-prescription-bottle-medical text-amber-400"></i>
            <span>Pharmacies</span>
          </div>
        </button>
        <button onclick="filterGisCategory('bloodbanks')" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-input hover:text-main transition-all text-left">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-droplet text-red-400"></i>
            <span>Blood Banks</span>
          </div>
        </button>
        <button onclick="filterGisCategory('eyecare')" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-input hover:text-main transition-all text-left">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-eye text-blue-400"></i>
            <span>Eye Care</span>
          </div>
        </button>
        <button onclick="filterGisCategory('ambulance')" class="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl hover:bg-input hover:text-main transition-all text-left">
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-truck-medical text-red-500"></i>
            <span>108 Ambulance</span>
          </div>
        </button>
      </nav>

      <div class="pt-4 border-t border-theme/60 space-y-3">
        <div class="p-3.5 rounded-2xl bg-input/60 border border-theme text-[11px] space-y-1.5">
          <p class="font-extrabold text-main flex items-center gap-1.5">
            <i class="fa-solid fa-shield-halved text-emerald-400"></i>
            <span>Verified Source</span>
          </p>
          <p class="text-muted leading-tight">Data sourced from Tamil Nadu Health Directory and verified SBTC blood bank records.</p>
        </div>
      </div>
    </aside>

    <!-- MAIN MAP CONTENT CONTAINER -->
    <main class="flex-1 flex flex-col space-y-5 min-w-0">

      <!-- PAGE TITLE & VERIFIED HEADER -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card border border-theme/80 rounded-3xl p-5 shadow-xl">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">Public GIS Infrastructure</span>
            <span class="text-xs text-muted font-semibold" id="gis-page-total-count">Loading Facilities...</span>
          </div>
          <h1 class="text-xl md:text-2xl font-extrabold text-main tracking-tight">Tamil Nadu Medical Facility Map</h1>
          <p class="text-xs text-muted">Interactive GIS mapping covering all 38 Tamil Nadu districts and emergency trauma corridors.</p>
        </div>

        <!-- SEARCH BAR -->
        <div class="relative max-w-sm w-full">
          <i class="fa-solid fa-magnifying-glass absolute left-3.5 top-3 text-muted text-xs"></i>
          <input type="text" id="gis-search-input" oninput="performGisSearch(this.value)" placeholder="Search facility name, district, or area..." class="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-input border border-theme text-main text-xs focus:outline-none focus:border-emerald-500 transition-all" />
        </div>
      </div>

      <!-- DYNAMIC CATEGORY FILTER PILLS BAR -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar" id="gis-category-filters">
        <!-- Rendered dynamically via app.js -->
      </div>

      <!-- INTERACTIVE MAP CONTAINER CARD -->
      <div class="relative rounded-3xl overflow-hidden border border-theme shadow-2xl bg-card">
        
        <!-- MAP CONTROLS OVERLAY (SINGLE POSITIONED CONTAINER) -->
        <div class="map-controls absolute top-4 right-4 z-[1000] flex flex-col gap-2.5 items-stretch max-w-[210px]">
          <!-- 1. CENTERED ON GPS -->
          <button onclick="findNearMeMap()" id="btn-map-near-me" class="bg-card/95 backdrop-blur-md border border-theme text-main hover:bg-input font-extrabold text-xs px-3.5 py-2.5 rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 min-h-[44px]">
            <i class="fa-solid fa-location-crosshairs text-emerald-400 text-sm"></i>
            <span>Centered on GPS</span>
          </button>

          <!-- 2. VERTICAL ZOOM GROUP (+ / -) -->
          <div class="flex flex-col bg-card/95 backdrop-blur-md border border-theme rounded-xl shadow-lg overflow-hidden divide-y divide-theme">
            <button onclick="gisZoomIn()" title="Zoom In (+)" class="py-2 px-3 hover:bg-input text-main font-black text-sm flex items-center justify-center transition-all min-h-[44px] hover:text-emerald-400">
              <i class="fa-solid fa-plus"></i>
            </button>
            <button onclick="gisZoomOut()" title="Zoom Out (−)" class="py-2 px-3 hover:bg-input text-main font-black text-sm flex items-center justify-center transition-all min-h-[44px] hover:text-emerald-400">
              <i class="fa-solid fa-minus"></i>
            </button>
          </div>

          <!-- 3. FIT ALL -->
          <button onclick="fitAllGisFacilities()" class="bg-card/95 backdrop-blur-md border border-theme text-main hover:bg-input font-bold text-xs px-3.5 py-2 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 min-h-[44px]">
            <i class="fa-solid fa-expand text-blue-400"></i>
            <span>Fit All</span>
          </button>

          <!-- 4. RESET MAP -->
          <button onclick="resetGisMapView()" class="bg-card/95 backdrop-blur-md border border-theme text-main hover:bg-input font-bold text-xs px-3.5 py-2 rounded-xl shadow-md transition-all flex items-center justify-center gap-1.5 min-h-[44px]">
            <i class="fa-solid fa-rotate-right text-purple-400"></i>
            <span>Reset Map</span>
          </button>
        </div>

        <!-- EMPTY STATE NOTICE -->
        <div id="gis-empty-notice" class="hidden absolute inset-0 z-[2000] bg-card/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-3">
          <div class="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center text-2xl font-bold">
            <i class="fa-solid fa-building-circle-exclamation"></i>
          </div>
          <h3 class="font-extrabold text-main text-base">No Verified Facilities Found</h3>
          <p class="text-xs text-muted max-w-sm">No verified healthcare facilities matched your active search query or category filter.</p>
          <button onclick="resetGisMapView()" class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs transition-all">
            Reset Category Filters
          </button>
        </div>

        <!-- LEAFLET MAP CANVAS -->
        <div id="map" class="w-full h-[65vh] min-h-[480px] max-h-[620px] z-10"></div>

        <!-- MAP FACILITY LEGEND -->
        <div class="p-3 bg-card/95 border-t border-theme flex flex-wrap items-center justify-between gap-3 text-[11px] text-muted">
          <span class="font-extrabold text-main uppercase tracking-wider text-[10px]">MAP LEGEND:</span>
          <div class="flex flex-wrap items-center gap-3">
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Hospital</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Diagnostic</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Pharmacy</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-red-500"></span> Blood Bank</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Eye Care</span>
            <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-red-600"></span> 108 Ambulance</span>
          </div>
        </div>
      </div>

      <!-- DYNAMIC SUMMARY CARDS GRID -->
      <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 pt-1">
        <div class="bg-card border border-theme/80 rounded-2xl p-4 shadow-sm space-y-1">
          <span class="text-[10px] font-extrabold uppercase text-muted tracking-wider">TOTAL FACILITIES</span>
          <p class="text-xl font-black text-main" id="gis-card-total">0</p>
          <span class="text-[10px] text-emerald-400 font-bold">✓ Verified Dataset</span>
        </div>

        <div class="bg-card border border-theme/80 rounded-2xl p-4 shadow-sm space-y-1">
          <span class="text-[10px] font-extrabold uppercase text-muted tracking-wider">HOSPITALS & MC</span>
          <p class="text-xl font-black text-emerald-400" id="gis-card-hospitals">0</p>
          <span class="text-[10px] text-muted">24/7 Trauma Hubs</span>
        </div>

        <div class="bg-card border border-theme/80 rounded-2xl p-4 shadow-sm space-y-1">
          <span class="text-[10px] font-extrabold uppercase text-muted tracking-wider">DIAGNOSTICS</span>
          <p class="text-xl font-black text-purple-400" id="gis-card-diagnostics">0</p>
          <span class="text-[10px] text-muted">HPR Verified Labs</span>
        </div>

        <div class="bg-card border border-theme/80 rounded-2xl p-4 shadow-sm space-y-1">
          <span class="text-[10px] font-extrabold uppercase text-muted tracking-wider">PHARMACIES</span>
          <p class="text-xl font-black text-amber-400" id="gis-card-pharmacies">0</p>
          <span class="text-[10px] text-muted">Jan Aushadhi Outlets</span>
        </div>

        <div class="bg-card border border-theme/80 rounded-2xl p-4 shadow-sm space-y-1">
          <span class="text-[10px] font-extrabold uppercase text-muted tracking-wider">BLOOD BANKS</span>
          <p class="text-xl font-black text-red-400" id="gis-card-bloodbanks">0</p>
          <span class="text-[10px] text-muted">SBTC Synced Units</span>
        </div>
      </div>

    </main>
  </div>

  <!-- SLIDING FACILITY DETAILS DRAWER (RIGHT / BOTTOM SHEET) -->
  <div id="facility-details-drawer" class="fixed inset-y-0 right-0 max-w-md w-full bg-card border-l border-theme z-[5000] hidden shadow-2xl p-6 flex flex-col justify-between overflow-y-auto backdrop-blur-xl">
    <div class="space-y-5">
      <div class="flex items-center justify-between border-b border-theme pb-4">
        <div>
          <span class="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold uppercase" id="fac-drawer-category">Facility Category</span>
          <h3 class="font-extrabold text-main text-lg leading-tight mt-1" id="fac-drawer-name">Facility Name</h3>
        </div>
        <button onclick="closeFacilityDetailsDrawer()" class="text-muted hover:text-main text-xl">
          <i class="fa-solid fa-xmark"></i>
        </button>
      </div>

      <div class="space-y-3.5 text-xs text-muted">
        <div class="p-3.5 rounded-2xl bg-input border border-theme space-y-1 text-main">
          <span class="font-extrabold text-[10px] text-emerald-400 uppercase tracking-wider block">ADDRESS & DISTRICT</span>
          <p class="font-semibold" id="fac-drawer-address">Address</p>
          <p class="text-muted text-[11px]" id="fac-drawer-district">District</p>
        </div>

        <div class="p-3.5 rounded-2xl bg-input border border-theme space-y-1 text-main">
          <span class="font-extrabold text-[10px] text-emerald-400 uppercase tracking-wider block">OPERATING HOURS</span>
          <p class="font-semibold" id="fac-drawer-hours">24 Hours / 7 Days</p>
        </div>

        <div class="p-3.5 rounded-2xl bg-input border border-theme space-y-1 text-main">
          <span class="font-extrabold text-[10px] text-emerald-400 uppercase tracking-wider block">PUBLIC CONTACT</span>
          <p class="font-semibold" id="fac-drawer-phone">104 / 044-25305000</p>
        </div>

        <div class="p-3.5 rounded-2xl bg-input border border-theme space-y-1">
          <span class="font-extrabold text-[10px] text-emerald-400 uppercase tracking-wider block">VERIFICATION METADATA</span>
          <p class="text-main font-bold" id="fac-drawer-source">Source Name</p>
          <p class="text-[11px] text-muted">Last verified: <span id="fac-drawer-updated">2026-08-23</span></p>
        </div>
      </div>
    </div>

    <div class="pt-4 border-t border-theme space-y-2">
      <a id="fac-drawer-gmaps" href="#" target="_blank" class="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs py-3 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2">
        <i class="fa-solid fa-diamond-turn-right"></i>
        <span>Get Directions in Google Maps</span>
      </a>
      <button onclick="closeFacilityDetailsDrawer()" class="w-full bg-input border border-theme text-main font-bold text-xs py-2.5 rounded-2xl hover:bg-card transition-all">
        Close Details
      </button>
    </div>
  </div>

  <!-- VERIFIED DATA INFORMATION MODAL -->
  <div id="verified-data-info-modal" class="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[6000] hidden flex items-center justify-center p-4">
    <div class="bg-card border border-theme max-w-lg w-full rounded-3xl p-6 shadow-2xl space-y-5 relative">
      <div class="flex items-center justify-between border-b border-theme pb-4">
        <h3 class="font-extrabold text-main text-base flex items-center gap-2">
          <i class="fa-solid fa-shield-halved text-emerald-400"></i>
          <span>Verified Healthcare Infrastructure Metadata</span>
        </h3>
        <button onclick="closeVerifiedDataModal()" class="text-muted hover:text-main">
          <i class="fa-solid fa-xmark text-lg"></i>
        </button>
      </div>

      <div class="space-y-3 text-xs text-muted leading-relaxed">
        <p class="text-main font-semibold">MedPulse.GIS aggregates only verified public healthcare infrastructure and state medical registries.</p>
        
        <div class="bg-input border border-theme rounded-2xl p-4 space-y-2 font-mono text-[11px] text-main">
          <div class="flex justify-between border-b border-theme pb-2 font-bold text-emerald-400">
            <span>DATA SOURCE</span><span>STATUS</span>
          </div>
          <div class="flex justify-between"><span>TN Health HQ Directory:</span><span class="text-emerald-400 font-bold">VERIFIED</span></div>
          <div class="flex justify-between"><span>State Blood Transfusion (SBTC):</span><span class="text-emerald-400 font-bold">VERIFIED</span></div>
          <div class="flex justify-between"><span>ABDM HPR Registered Hubs:</span><span class="text-emerald-400 font-bold">VERIFIED</span></div>
          <div class="flex justify-between"><span>Coordinate Precision:</span><span class="text-emerald-400 font-bold">CENTROID / GPS</span></div>
        </div>

        <p>Zero unverified, commercial, or synthetic markers are included in this public healthcare directory.</p>
      </div>

      <div class="flex justify-end pt-2">
        <button onclick="closeVerifiedDataModal()" class="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-lg transition-all">
          Close Audit Window
        </button>
      </div>
    </div>
  </div>

  <!-- FOOTER -->
  <footer class="border-t border-theme py-6 px-4 md:px-8 bg-card text-center text-xs text-muted">
    <p>MedPulse.GIS — Statewide Real-Time Outpatient Infrastructure · DPDPA 2023 Compliant</p>
  </footer>

</body>
</html>
