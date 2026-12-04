/* ==========================================================================
   Sanpo Rewards Interactive Mini-Simulator
   Lets visitors drag fare, distance, and sustenance sliders (plus distance-based
   auto planned-fare mode at 65 yen/km) to experience how saved fare converts
   into 3 reward patterns while sustenance stays separate.
   ========================================================================== */

const STEPS_PER_KM = 1400;
const FARE_PER_KM_YEN = 65;

function formatNum(value) {
  return Math.round(value).toLocaleString("ja-JP");
}

function calcRuleProgress(value, unitAmount) {
  const units = Math.floor(value / unitAmount);
  const remainderRaw = unitAmount - (value % unitAmount);
  const remainder = value % unitAmount === 0 && value > 0 ? unitAmount : remainderRaw;
  const currentStep = Math.max(0, Math.min(unitAmount, unitAmount - remainder));
  const pct = Math.round((currentStep / unitAmount) * 100);
  return { units, remainder, currentStep, pct };
}

function estimatePlannedFareFromKm(distanceKm) {
  const raw = Math.round((Math.max(0, distanceKm) * FARE_PER_KM_YEN) / 20) * 20;
  return Math.min(2000, Math.max(0, raw));
}

function initRewardsDemo() {
  const root = document.getElementById("rewards-demo-stage");
  if (!root) return;

  const autoFareToggle = document.getElementById("sim-auto-fare");
  const plannedInput = document.getElementById("sim-planned-fare");
  const actualInput = document.getElementById("sim-actual-fare");
  const distanceInput = document.getElementById("sim-distance");
  const sustenanceInput = document.getElementById("sim-sustenance");

  const plannedOut = document.getElementById("sim-planned-fare-val");
  const actualOut = document.getElementById("sim-actual-fare-val");
  const distanceOut = document.getElementById("sim-distance-val");
  const sustenanceOut = document.getElementById("sim-sustenance-val");

  const savedFareEl = document.getElementById("kpi-saved-fare");
  const remainingEl = document.getElementById("kpi-reward-remaining");
  const sustenanceEl = document.getElementById("kpi-sustenance");
  const stepsEl = document.getElementById("kpi-steps");
  const moodEl = document.getElementById("rewards-demo-mood");

  const p500Val = document.getElementById("pat-500-val");
  const p500Bar = document.getElementById("pat-500-bar");
  const p500Next = document.getElementById("pat-500-next");

  const p1000Val = document.getElementById("pat-1000-val");
  const p1000Bar = document.getElementById("pat-1000-bar");
  const p1000Next = document.getElementById("pat-1000-next");

  const pAccVal = document.getElementById("pat-acc-val");
  const pAccBar = document.getElementById("pat-acc-bar");
  const pAccNext = document.getElementById("pat-acc-next");

  const pDistVal = document.getElementById("pat-dist-val");
  const pDistBar = document.getElementById("pat-dist-bar");
  const pDistNext = document.getElementById("pat-dist-next");

  const syncRangeFallback = (slider) => {
    if (CSS.supports("accent-color", "auto")) return;
    const min = Number(slider.min) || 0;
    const max = Number(slider.max) || 100;
    const val = Number(slider.value) || 0;
    const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
    slider.style.setProperty("--progress", `${pct}%`);
  };

  const render = () => {
    const distance = Number(distanceInput.value) || 0;

    if (autoFareToggle?.checked) {
      const autoFare = estimatePlannedFareFromKm(distance);
      plannedInput.value = String(autoFare);
      syncRangeFallback(plannedInput);
    }

    const planned = Number(plannedInput.value) || 0;
    const actual = Number(actualInput.value) || 0;
    const sustenance = Number(sustenanceInput.value) || 0;

    plannedOut.textContent = autoFareToggle?.checked
      ? `${formatNum(planned)} 円（自動）`
      : `${formatNum(planned)} 円`;
    actualOut.textContent = `${formatNum(actual)} 円`;
    distanceOut.textContent = `${distance.toFixed(1)} km`;
    sustenanceOut.textContent = `${formatNum(sustenance)} 円`;

    const savedFare = Math.max(0, planned - actual);
    const rewardRemaining = savedFare; // Sustenance does NOT reduce reward remaining!
    const estimatedSteps = Math.round(distance * STEPS_PER_KM);

    savedFareEl.textContent = `${formatNum(savedFare)} 円`;
    remainingEl.textContent = `${formatNum(rewardRemaining)} 円`;
    sustenanceEl.textContent = `${formatNum(sustenance)} 円`;
    stepsEl.textContent = `${formatNum(estimatedSteps)} 歩`;

    // Mood message matching the actual app's feel
    if (rewardRemaining >= 1000) {
      moodEl.textContent = "🎉 たっぷりご褒美タイムいけそう！（補給代を引かれずそのまま残っています）";
    } else if (rewardRemaining >= 500) {
      moodEl.textContent = "🍰 プチご褒美OK！カフェやパン屋さんへ（補給代は別枠扱い）";
    } else if (distance >= 5) {
      moodEl.textContent = "🌿 いい距離歩いた！距離連動ご褒美でしっかり手応えあり";
    } else {
      moodEl.textContent = "🚶 少しずつご褒美をためていこう（スライダーを動かして試せます）";
    }

    // Pattern 1: Instant 500 yen
    const r500 = calcRuleProgress(rewardRemaining, 500);
    p500Val.textContent = `${formatNum(r500.units * 500)} 円分`;
    p500Bar.max = 500;
    p500Bar.value = r500.currentStep;
    p500Next.textContent = `次の500円まであと ${formatNum(r500.remainder)} 円（${r500.pct}%）`;

    // Pattern 2: Instant 1000 yen (decimal)
    const r1000 = calcRuleProgress(rewardRemaining, 1000);
    p1000Val.textContent = `${formatNum(rewardRemaining)} 円分`;
    p1000Bar.max = 1000;
    p1000Bar.value = r1000.currentStep;
    p1000Next.textContent = `次の1,000円まであと ${formatNum(r1000.remainder)} 円（${r1000.pct}%）`;

    // Pattern 3: Accumulate 1000 yen / unit
    pAccVal.textContent = `${r1000.units} 口`;
    pAccBar.max = 1000;
    pAccBar.value = r1000.currentStep;
    pAccNext.textContent = `次の1口まであと ${formatNum(r1000.remainder)} 円（${r1000.pct}%）`;

    // Pattern 4: Distance linked 5.0 km / unit
    const rDist = calcRuleProgress(Math.round(distance * 10), 50);
    pDistVal.textContent = `${rDist.units} 回分`;
    pDistBar.max = 50;
    pDistBar.value = rDist.currentStep;
    pDistNext.textContent = `次の1回分まであと ${(rDist.remainder / 10).toFixed(1)} km（${rDist.pct}%）`;
  };

  plannedInput.addEventListener("input", () => {
    if (autoFareToggle?.checked) {
      autoFareToggle.checked = false;
    }
    render();
  });

  autoFareToggle?.addEventListener("change", render);

  [actualInput, distanceInput, sustenanceInput].forEach((input) => {
    input.addEventListener("input", render);
  });

  render();
}

initRewardsDemo();
