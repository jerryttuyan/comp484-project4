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
};

const questions = Object.keys(buildings);
let currentQuestion = 0;
let score = 0;

async function init() {
  // Request the needed libraries.
  const [{ AdvancedMarkerElement }] = await Promise.all([
    google.maps.importLibrary("marker"),
    google.maps.importLibrary("maps"),
  ]);
  // Get the gmp-map element.
  const mapElement = document.querySelector("gmp-map");

  // Get the inner map.
  const innerMap = mapElement.innerMap;

  // Set map options.
  innerMap.setOptions({
    mapTypeControl: false,
    disableDoubleClickZoom: true,
    gestureHandling: "none",
    zoomControl: false,
    keyboardShortcuts: false,
  });

  // Add a marker positioned at the map center (CSUN).
  new AdvancedMarkerElement({
    map: innerMap,
    position: mapElement.center,
    title: "CSUN",
  });

  //display the current question
  document.getElementById("prompt").textContent =
    `Where is ${questions[currentQuestion]}?`;

  innerMap.addListener("dblclick", function (event) {
    console.log(event.latLng.toJSON());
  });

  // add a double-click listener to the map
  innerMap.addListener("dblclick", function (event) {
    if (currentQuestion >= questions.length) return;

    const name = questions[currentQuestion];
    const bounds = new google.maps.LatLngBounds(buildings[name].bounds);
    const correct = bounds.contains(event.latLng);

    new google.maps.Rectangle({
      map: innerMap,
      bounds: buildings[name].bounds,
      strokeColor: correct ? "green" : "red",
      fillColor: correct ? "green" : "red",
      fillOpacity: 0.3,
      clickable: false,
    });
    console.log(name);

    if (correct) {
      score++;
      document.getElementById("feedback").textContent = "Correct!";
    } else {
      document.getElementById("feedback").textContent = "Incorrect!";
    }

    const item = document.createElement("li");
    item.textContent = `Where is ${name}? — ${correct ? "Correct" : "Incorrect"}`;
    item.style.color = correct ? "green" : "red";
    document.getElementById("history").appendChild(item);

    currentQuestion++;

    if (currentQuestion < questions.length) {
      document.getElementById("prompt").textContent =
        `Where is ${questions[currentQuestion]}?`;
    } else {
      updateTimer();
      document.getElementById("prompt").textContent =
        `Final score: ${score}/${questions.length}`;
      clearInterval(timerId);
    }
  });
  const timer = document.getElementById("timer");
  const startTime = Date.now();

  function updateTimer() {
    const seconds = Math.floor((Date.now() - startTime) / 1000);
    timer.textContent = `Time: ${seconds}s`;
  }

  const timerId = setInterval(updateTimer, 1000);
}
void init();
