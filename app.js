// weather codes

const descriptionCodes = {
	"0": "Clear sky",
	"1": "Mainly clear",
	"2": "Partly cloudy",
	"3": "Overcast",
	"45": "Fog",
	"48": "Depositing rime fog",
	"51": "Light drizzle",
	"53": "Moderate drizzle",
	"55": "Dense drizzle",
	"56": "Light freezing drizzle",
	"57": "Dense freezing drizzle",
	"61": "Slight rain",
	"63": "Moderate rain",
	"65": "Heavy rain",
	"66": "Light freezing rain",
	"67": "Heavy freezing rain",
	"71": "Slight snowfall",
	"73": "Moderate snowfall",
	"75": "Heavy snowfall",
	"77": "Snow grains",
	"80": "Slight rain showers",
	"81": "Moderate rain showers",
	"82": "Violent rain showers",
	"85": "Slight snow showers",
	"86": "Heavy snow showers",
	"95": "Thunderstorm",
	"96": "Thunderstorm with slight hail",
	"97": "Heavy thunderstorm",
	"99": "Thunderstorm with heavy hail"
}


// html elements
const input = document.getElementById("city"); // input field
const submit = document.getElementById("submit"); // button


// popup
const output = document.getElementById("output"); // output dialog
const city1 = document.getElementById("city1"); 
const degreesEl = document.getElementById("degrees"); 
const descriptOutput = document.getElementById("description");
const answer = document.getElementById("answer");
const closePopup = document.getElementById("close"); // close dialog button

// questions 
const umbrella = document.getElementById("umbrella");
const sunglasses = document.getElementById("sunglasses");
// check which button is clicked
let isUmbrella = false;
let isSunglasses = false;
umbrella.addEventListener("click", () => 
  {if(umbrella.checked){
  isUmbrella = true;
}})

sunglasses.addEventListener("click", () => 
  {if(sunglasses.checked){
  isSunglasses = true;
}})

if(sunglasses.checked){
  isSunglasses = true;
}
submit.addEventListener("click",  (e) => {
    const cityInput = input.value.trim();
    updateOutput(cityInput);

});

closePopup.addEventListener("click", (e) => output.close());

async function getCoordinates(cityInput){
    // get the coordinates of the city first based on inserting the input in the link
    const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${cityInput}&count=10&language=en&format=json`;
    let geoData;
    try{
        const geoRes = await fetch(geoURL);
        if(!geoRes.ok){
            throw new Error(`Failed geocoding: ${geoRes.status}`);
        }
        geoData = await geoRes.json();
    } catch(error){
        const errorMessage = `Error: ${error.message}`;
        return null;
    }
    
    // get the first item in the list of objects that matches the input
    const location = geoData.results[0];
    // get the coordinates, name, and country to use when calling the weather function

    const {name, country, latitude, longitude} = location;

    // call getWeather based on the latitude and longitude extracted 
    const weather = await getWeather(latitude, longitude);

    return {name, country, ...weather};

}

// getting the weather based on coordinates

async function getWeather(latitude, longitude){
    // hourly weather
    const URL = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=weather_code&hourly=temperature_2m,cloud_cover,weather_code,uv_index,precipitation_probability`;
    let weatherData;
    try{
        const weatherResponse = await fetch(URL);
        if(!weatherResponse.ok){
            throw new Error(`Failed to get data: ${weatherResponse.status}`);
        }
        weatherData = await weatherResponse.json();
    } catch(error){
        const errorMessage = `Error: ${error.message}`;
        return null;
    }
    // get the data from the object - degrees, description
    const {temperature_2m:degrees, weather_code, cloud_cover, uv_index, precipitation_probability:rain} = weatherData.hourly;
    // return first index because each field is an array
    return {
    temp: degrees[0],
    weatherCode: weather_code[0],
    cloudCover: cloud_cover[0],
    uvIndex: uv_index[0],
    rain: rain[0]
    };
};

// updating the ui 
async function updateOutput(cityInput){ 
    answer.innerHTML = "";
    const data = await getCoordinates(cityInput)
    // destructure object returned by getCoordinates
    const {name, temp, weatherCode, cloudCover, uvIndex, rain} = data;
    // get description from descriptionCode object matching the weatherCode
    const description = descriptionCodes[weatherCode];
    // get the clicked question (s)



  if (isUmbrella) {
    if (rain >= 40) {
      answer.innerHTML += `Yes, bring an umbrella! The probability of rain is ${rain}%.<br>`;
    } else if (rain >= 30) {
      answer.innerHTML += `Maybe bring an umbrella. The probability of rain is ${rain}%.<br>`;
    } else {
      answer.innerHTML += `No need to bring an umbrella. The probability of rain is ${rain}%.<br>`;
    }
  }
  if (isSunglasses) {
    if (cloudCover < 70 || uvIndex >= 3) {
      answer.innerHTML += `Yes (unless it's nighttime)! Be sure to wear sunscreen as well. Cloud cover is ${cloudCover}% and the UV index is ${uvIndex}.<br>`;
    } else {
      answer.innerHTML += `Sunglasses are probably not needed. Cloud cover is ${cloudCover}% and the UV index is ${uvIndex}.<br>`;
    }
  }
    city1.textContent = name; // safer to use textContent rather than innerHTML
    degreesEl.innerHTML = `${Math.round(temp)}<span style="font-size: 90px; vertical-align: super">°C</span>`; // so it doesn't return a float
    descriptOutput.textContent = description;

    output.showModal();

}



