// list of buildings with their bounds
const buildings = {
  "University Library": {
    code: "UL",
    grid: "D4",
    bounds: {
      north: 34.24041459111587,
      west: -118.53002673875154,
      south: 34.23990903628787,
      east: -118.52863199008432,
    },
  },
  "Sustainability Center": {
    code: "SB",
    grid: "F4",
    bounds: {
      north: 34.240873078810964,
      west: -118.52675288528064,
      south: 34.24070278792495,
      east: -118.52615246968264,
    },
  },
  "Jacaranda Hall": {
    code: "JD",
    grid: "E5",
    bounds: {
      north: 34.24204454869924,
      west: -118.52941040101106,
      south: 34.241047060904314,
      east: -118.52783711618135,
    },
  },
  "Arbor Grill": {
    code: "AR",
    grid: "D5",
    bounds: {
      north: 34.24131937736206,
      west: -118.52977336461831,
      south: 34.24103828954461,
      east: -118.52955713731592,
    },
  },
  "Sequoia Hall": {
    code: "SQ",
    grid: "E4",
    bounds: {
      north: 34.24079012704871,
      west: -118.52843173132918,
      south: 34.240138897226124,
      east: -118.52760344284265,
    },
  },
  "Bayramian Hall": {
    code: "BH",
    grid: "C4",
    bounds: {
      north: 34.24069894848033,
      west: -118.53146440268716,
      south: 34.239918444142766,
      east: -118.53018767125972,
    },
  },
  Education: {
    code: "ED",
    grid: "C5",
    bounds: {
      north: 34.241550399504206,
      west: -118.5314322161806,
      south: 34.241106936503925,
      east: -118.53043443447679,
    },
  },
  "Education Administration": {
    code: "EA",
    grid: "C5",
    bounds: {
      north: 34.24203820610612,
      west: -118.53158241987795,
      south: 34.24163022259614,
      east: -118.53127128364774,
    },
  },
  "Magnolia Hall": {
    code: "MG",
    grid: "E4",
    bounds: {
      north: 34.23966123090073,
      west: -118.5284066845626,
      south: 34.239208888465285,
      east: -118.52814919251,
    },
  },
};

const required = "Sustainability Center";
const choices = Object.keys(buildings);
const questions = [];

// week 10: remove each pick so it cant repeat
choices.splice(choices.indexOf(required), 1);
for (let i = 0; i < 4; i++) {
  const index = Math.floor(Math.random() * choices.length);
  questions.push(choices[index]);
  choices.splice(index, 1);
}

// put the required building in a random spot
questions.splice(Math.floor(Math.random() * 5), 0, required);

let currentQuestion = 0;
let score = 0;

const progress = document.getElementById("progress");
const feedback = document.getElementById("feedback");

function showQuestion() {
  progress.textContent = `Question ${currentQuestion + 1} of ${questions.length}`;
  const locationName = document.createElement("strong");
  locationName.textContent = questions[currentQuestion];

  document
    .getElementById("prompt")
    .replaceChildren(`Where is `, locationName, `?`);
}

async function init() {
  // load google maps
  const [{ AdvancedMarkerElement }] = await Promise.all([
    google.maps.importLibrary("marker"),
    google.maps.importLibrary("maps"),
  ]);
  const mapElement = document.querySelector("gmp-map");
  const innerMap = mapElement.innerMap;

  // keep the map still during the quiz
  innerMap.setOptions({
    disableDefaultUI: true,
    clickableIcons: false,
    disableDoubleClickZoom: true,
    gestureHandling: "none",
    keyboardShortcuts: false,
  });

  // keep all the buildings in view on small screens
  function resizeMap() {
    innerMap.setZoom(mapElement.clientWidth < 600 ? 16 : 17);
  }

  resizeMap();
  window.addEventListener("resize", resizeMap);

  // mark the center of campus
  // new AdvancedMarkerElement({
  //   map: innerMap,
  //   position: mapElement.center,
  //   title: "CSUN",
  // });

  showQuestion();

  // start and show the timer
  const timer = document.getElementById("timer");
  const startTime = Date.now();

  function updateTimer() {
    const seconds = Math.floor((Date.now() - startTime) / 1000);
    timer.textContent = `Time: ${seconds}s`;
  }

  const timerId = setInterval(updateTimer, 1000);

  // check if the double click landed inside the building
  innerMap.addListener("dblclick", function (event) {
    if (currentQuestion >= questions.length) return;

    const name = questions[currentQuestion];
    const bounds = new google.maps.LatLngBounds(buildings[name].bounds);
    const correct = bounds.contains(event.latLng);
    const color = correct ? "green" : "red";

    const rectangle = new google.maps.Rectangle({
      map: innerMap,
      bounds: buildings[name].bounds,
      strokeColor: color,
      fillColor: color,
      fillOpacity: 0.65,
      clickable: false,
    });

    // animation to fade out the rectangle after 300ms
    const animationStart = performance.now();

    function fadeAnswer() {
      const elapsed = performance.now() - animationStart;
      const progress = Math.min(elapsed / 300, 1);
      rectangle.setOptions({ fillOpacity: 0.65 - 0.35 * progress });

      if (progress < 1) {
        requestAnimationFrame(fadeAnswer);
      }
    }

    requestAnimationFrame(fadeAnswer);

    if (correct) {
      score++;
    }

    // week 12: css classes for the answer colors
    const result = correct ? "Correct" : "Incorrect";
    feedback.className = correct ? "correct" : "incorrect";
    feedback.textContent = `${result}! ${name} is shown in ${color}.`;

    const item = document.createElement("li");
    item.textContent = `${name} — ${result}`;
    item.className = feedback.className;
    document.getElementById("history").appendChild(item);

    currentQuestion++;

    if (currentQuestion < questions.length) {
      showQuestion();
    } else {
      updateTimer();
      progress.textContent = "Quiz complete";
      document.getElementById("prompt").textContent =
        `Final score: ${score}/${questions.length}`;
      clearInterval(timerId);
    }
  });
}
void init();
