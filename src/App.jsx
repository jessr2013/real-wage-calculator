import React, { useState, useEffect } from 'react';

// Preset configurations for typical work scenarios
const PRESETS = [
  {
    name: "🚗 Standard Commuter",
    description: "Average office job with daily highway commute and standard expenses.",
    payType: "salary",
    salary: 68000,
    hourlyRate: 32.50,
    hoursPerWeek: 40,
    weeksPerYear: 50,
    daysPerWeek: 5,
    taxRate: 22,
    commuteTime: 1.2, // hours per day (round trip)
    commuteCost: 12, // dollars per day (gas, wear & tear, tolls)
    otherExpenses: 25, // dollars per week (lunch, professional wear, coffee)
    prepTime: 0.5, // hours per day (unpaid prep, getting ready)
  },
  {
    name: "🏠 Fully Remote Pro",
    description: "High-earning remote role with zero commute, but minor home-office upkeep.",
    payType: "salary",
    salary: 115000,
    hourlyRate: 55,
    hoursPerWeek: 40,
    weeksPerYear: 50,
    daysPerWeek: 5,
    taxRate: 28,
    commuteTime: 0,
    commuteCost: 0,
    otherExpenses: 15, // internet, home coffee
    prepTime: 0.1, // virtually instant start
  },
  {
    name: "🌆 High-Cost City Commuter",
    description: "City job with public transit costs, high tax, long commute, and expensive lunches.",
    payType: "salary",
    salary: 95000,
    hourlyRate: 45.50,
    hoursPerWeek: 45,
    weeksPerYear: 50,
    daysPerWeek: 5,
    taxRate: 30,
    commuteTime: 2.0, // hours per day public transit
    commuteCost: 18, // train ticket + subway
    otherExpenses: 65, // weekly client/team lunch + premium coffee
    prepTime: 0.8, // getting ready + decompression
  },
  {
    name: "🍔 Hourly Service Worker",
    description: "Part-time or shift-based job with uniforms, unpaid breaks, and physical commute.",
    payType: "hourly",
    salary: 31200,
    hourlyRate: 16.00,
    hoursPerWeek: 35,
    weeksPerYear: 50,
    daysPerWeek: 5,
    taxRate: 12,
    commuteTime: 0.8,
    commuteCost: 6,
    otherExpenses: 12, // uniform laundry/lunch
    prepTime: 0.4, // unpaid setup/clocker prep
  }
];

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark' || 
        (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    return false;
  });

  // Dual job/scenario states for side-by-side comparison
  const [compareMode, setCompareMode] = useState(false);

  // Scenario A State
  const [jobA, setJobA] = useState({
    name: "Job Profile A",
    payType: "salary", // "salary" | "hourly"
    salary: 75000,
    hourlyRate: 36,
    hoursPerWeek: 40,
    weeksPerYear: 50,
    daysPerWeek: 5,
    taxRate: 24,
    commuteTime: 1.0, // hours per day (round trip)
    commuteCost: 10, // dollars per day
    otherExpenses: 30, // dollars per week
    prepTime: 0.5, // hours per day (unpaid prep/wind-down)
  });

  // Scenario B State
  const [jobB, setJobB] = useState({
    name: "Job Profile B",
    payType: "hourly",
    salary: 85000,
    hourlyRate: 42.50,
    hoursPerWeek: 40,
    weeksPerYear: 50,
    daysPerWeek: 5,
    taxRate: 26,
    commuteTime: 1.8,
    commuteCost: 20,
    otherExpenses: 50,
    prepTime: 0.8,
  });

  // Track active job config input panel
  const [activeTab, setActiveTab] = useState<'A' | 'B'>('A');

  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const applyPreset = (preset, target) => {
    const targetSetter = target === 'A' ? setJobA : setJobB;
    targetSetter({
      name: preset.name,
      payType: preset.payType,
      salary: preset.salary,
      hourlyRate: preset.hourlyRate,
      hoursPerWeek: preset.hoursPerWeek,
      weeksPerYear: preset.weeksPerYear,
      daysPerWeek: preset.daysPerWeek,
      taxRate: preset.taxRate,
      commuteTime: preset.commuteTime,
      commuteCost: preset.commuteCost,
      otherExpenses: preset.otherExpenses,
      prepTime: preset.prepTime,
    });
  };

  const updateJobValue = (jobKey, field, value) => {
    const targetSetter = jobKey === 'A' ? setJobA : setJobB;
    targetSetter(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Main calculations engine
  const calculateMetrics = (job) => {
    const {
      payType,
      salary,
      hourlyRate,
      hoursPerWeek,
      weeksPerYear,
      daysPerWeek,
      taxRate,
      commuteTime,
      commuteCost,
      otherExpenses,
      prepTime
    } = job;

    // Nominal Gross Salary & Hourly Rate
    let annualGross = 0;
    let nominalHourly = 0;

    if (payType === 'salary') {
      annualGross = Number(salary) || 0;
      nominalHourly = annualGross / ((Number(hoursPerWeek) || 1) * (Number(weeksPerYear) || 1));
    } else {
      nominalHourly = Number(hourlyRate) || 0;
      annualGross = nominalHourly * (Number(hoursPerWeek) || 0) * (Number(weeksPerYear) || 0);
    }

    // Deductions
    const annualTaxes = annualGross * ((Number(taxRate) || 0) / 100);
    const annualCommuteCost = (Number(commuteCost) || 0) * (Number(daysPerWeek) || 0) * (Number(weeksPerYear) || 0);
    const annualOtherExpenses = (Number(otherExpenses) || 0) * (Number(weeksPerYear) || 0);
    const totalDeductions = annualTaxes + annualCommuteCost + annualOtherExpenses;

    const annualNetReal = Math.max(0, annualGross - totalDeductions);

    // Time Calculations
    const standardAnnualHours = (Number(hoursPerWeek) || 0) * (Number(weeksPerYear) || 0);
    const annualCommuteHours = (Number(commuteTime) || 0) * (Number(daysPerWeek) || 0) * (Number(weeksPerYear) || 0);
    const annualPrepHours = (Number(prepTime) || 0) * (Number(daysPerWeek) || 0) * (Number(weeksPerYear) || 0);
    const totalTrueHours = standardAnnualHours + annualCommuteHours + annualPrepHours;

    // Real Hourly Wage
    const realHourlyWage = totalTrueHours > 0 ? (annualNetReal / totalTrueHours) : 0;

    // Wage leak ratio
    const leakPercentage = nominalHourly > 0 ? Math.max(0, 100 - (realHourlyWage / nominalHourly) * 100) : 0;

    return {
      annualGross,
      nominalHourly,
      annualTaxes,
      annualCommuteCost,
      annualOtherExpenses,
      annualNetReal,
      standardAnnualHours,
      annualCommuteHours,
      annualPrepHours,
      totalTrueHours,
      realHourlyWage,
      leakPercentage,
      weeklyTakeHome: annualNetReal / (Number(weeksPerYear) || 52),
    };
  };

  const metricsA = calculateMetrics(jobA);
  const metricsB = calculateMetrics(jobB);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
      
      {/* HEADER */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur border-b border-slate-200 dark:border-slate-800 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <span className="text-3xl" role="img" aria-label="Wage calculator logo">💸</span>
            <div>
              <h1 className="text-xl sm:text-2xl font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                Real Wage Calculator
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium hidden sm:block">
                See your true hourly earnings after taxes, commutes, and work costs.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setCompareMode(!compareMode)}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all duration-150 flex items-center gap-1.5 ${
                compareMode 
                  ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20' 
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
              </svg>
              <span>{compareMode ? "Comparison Active" : "Compare 2 Jobs"}</span>
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-300 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? (
                <svg className="w-5 h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464a1 1 0 10-1.414 1.414l.707.707a1 1 0 001.414-1.414l-.707-.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 100 2h1z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-slate-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* QUICK PRESETS HERO */}
      <section className="bg-gradient-to-b from-emerald-50/50 to-transparent dark:from-slate-950/20 px-4 py-8 text-center border-b border-slate-100 dark:border-slate-800">
        <div className="max-w-4xl mx-auto">
          <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full">
            The Cost of Working
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold mt-3 tracking-tight text-slate-900 dark:text-white">
            What is your time <span className="underline decoration-emerald-500 decoration-wavy">actually</span> worth?
          </h2>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Your salary tells only half the story. Taxes, transportation costs, unpaid prep, and hours spent on highways eat away at your true hourly return. Apply a template below to see how it works:
          </p>

          {/* Preset Buttons Grid */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">
            {PRESETS.map((p, idx) => (
              <button
                key={idx}
                onClick={() => applyPreset(p, compareMode ? activeTab : 'A')}
                className="p-3 text-left rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-emerald-500 dark:hover:border-emerald-400 hover:shadow-md transition-all duration-150 group"
              >
                <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {p.name}
                </div>
                <div className="text-2xs text-slate-400 dark:text-slate-500 line-clamp-2 mt-1 leading-tight">
                  {p.description}
                </div>
              </button>
            ))}
          </div>

          {compareMode && (
            <div className="mt-5 flex justify-center items-center gap-3">
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">Targeting preset updates to:</span>
              <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-lg inline-flex">
                <button
                  onClick={() => setActiveTab('A')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    activeTab === 'A' 
                      ? 'bg-emerald-500 text-white shadow-sm' 
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  Job Profile A
                </button>
                <button
                  onClick={() => setActiveTab('B')}
                  className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                    activeTab === 'B' 
                      ? 'bg-emerald-500 text-white shadow-sm' 
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  Job Profile B
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* MAIN LAYOUT */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow w-full">
        
        {/* Dynamic Warning Alert if leak is extremely high */}
        {(metricsA.leakPercentage > 40 || (compareMode && metricsB.leakPercentage > 40)) && (
          <div className="mb-6 p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <h4 className="font-bold">High Income Leakage Detected!</h4>
              <p className="text-xs mt-1">
                More than 40% of the nominal wage is vanishing to expenses, taxes, and hidden unpaid hours. Your actual hourly returns are significantly discounted compared to your contract rate.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* LEFT: CALCULATOR INPUTS */}
          <div className={`${compareMode ? 'lg:col-span-6' : 'lg:col-span-5'} space-y-6`}>
            
            {/* If compare mode is active, show tabs at top of config */}
            {compareMode && (
              <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setActiveTab('A')}
                  className={`flex-1 py-3 text-center rounded-lg text-sm font-extrabold tracking-wide transition-all ${
                    activeTab === 'A'
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Configure Job A
                </button>
                <button
                  onClick={() => setActiveTab('B')}
                  className={`flex-1 py-3 text-center rounded-lg text-sm font-extrabold tracking-wide transition-all ${
                    activeTab === 'B'
                      ? 'bg-white dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Configure Job B
                </button>
              </div>
            )}

            {/* Input Form Card */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-6">
              
              {/* Profile Name & Header */}
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700/50 pb-4">
                <div className="space-y-1">
                  <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400 dark:text-slate-500">
