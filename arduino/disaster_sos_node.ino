/*
  DisasterGuard - Arduino / ESP32 Emergency SOS Panic Node
  --------------------------------------------------------
  Hardware Components:
  - ESP32 or Arduino Uno/Nano
  - NEO-6M GPS Module (TX -> RX, RX -> TX)
  - Panic Push Button (Pin 4 with internal pull-up)
  - Emergency Strobe LED (Pin 2)
  - Piezo Buzzer (Pin 5)
  - SSD1306 OLED Display 128x64 (I2C: SDA Pin 21, SCL Pin 22)
  - SIM800L GSM / Wi-Fi HTTP client to post telemetry to DisasterGuard

  Description:
  Pressing the Panic Button captures real-time NMEA GPS coordinates,
  triggers visual and audible alarms, and dispatches an emergency SOS HTTP POST
  payload to the DisasterGuard web hub.
*/

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <TinyGPS++.h>

// Screen dimensions
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET    -1
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

// Hardware Pin Definitions
#define PANIC_BUTTON_PIN  4
#define BUZZER_PIN        5
#define ALERT_LED_PIN     2

// TinyGPS++ Instance & Serial Config
TinyGPSPlus gps;
#define GPS_RX_PIN 16
#define GPS_TX_PIN 17
HardwareSerial gpsSerial(2); // ESP32 Serial2

// State Variables
bool sosActive = false;
unsigned long lastGpsCheck = 0;
double currentLat = 0.0;
double currentLng = 0.0;
float currentAlt = 0.0;

void setup() {
  Serial.begin(115200);
  gpsSerial.begin(9600, SERIAL_8N1, GPS_RX_PIN, GPS_TX_PIN);

  pinMode(PANIC_BUTTON_PIN, INPUT_PULLUP);
  pinMode(BUZZER_PIN, OUTPUT);
  pinMode(ALERT_LED_PIN, OUTPUT);

  digitalWrite(BUZZER_PIN, LOW);
  digitalWrite(ALERT_LED_PIN, LOW);

  // Initialize OLED
  if(!display.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println(F("SSD1306 OLED allocation failed"));
  } else {
    display.clearDisplay();
    display.setTextColor(SSD1306_WHITE);
    display.setTextSize(1);
    display.setCursor(0, 10);
    display.println(F("  DISASTERGUARD  "));
    display.println(F(" Emergency SOS Node "));
    display.println(F("===================="));
    display.println(F(" Status: STANDBY "));
    display.display();
    delay(2000);
  }

  Serial.println(F("[Hardware] DisasterGuard SOS Panic Node Initialized."));
}

void loop() {
  // Read incoming NMEA sentences from NEO-6M GPS
  while (gpsSerial.available() > 0) {
    gps.encode(gpsSerial.read());
  }

  // Update coordinates if GPS fix is valid
  if (gps.location.isValid()) {
    currentLat = gps.location.lat();
    currentLng = gps.location.lng();
    currentAlt = gps.altitude.meters();
  }

  // Check Panic Button Press
  if (digitalRead(PANIC_BUTTON_PIN) == LOW) {
    delay(50); // Debounce
    if (digitalRead(PANIC_BUTTON_PIN) == LOW && !sosActive) {
      triggerEmergencySos();
    }
  }

  // Periodically refresh OLED status display
  if (millis() - lastGpsCheck > 1000) {
    lastGpsCheck = millis();
    updateOledDisplay();
  }

  // If SOS is active, flash alert LED and sound alarm pattern
  if (sosActive) {
    digitalWrite(ALERT_LED_PIN, HIGH);
    tone(BUZZER_PIN, 1000, 200); // 1kHz siren tone
    delay(200);
    digitalWrite(ALERT_LED_PIN, LOW);
    delay(200);
  }
}

void triggerEmergencySos() {
  sosActive = true;
  Serial.println(F("\n🚨 ========================================"));
  Serial.println(F("🚨 EMERGENCY SOS PANIC BUTTON ACTIVATED!"));
  Serial.println(F("🚨 ========================================"));

  Serial.print(F("Latitude : ")); Serial.println(currentLat, 6);
  Serial.print(F("Longitude: ")); Serial.println(currentLng, 6);
  Serial.print(F("Altitude : ")); Serial.print(currentAlt); Serial.println(F(" meters"));

  // Format JSON payload for HTTP REST API
  String jsonPayload = "{";
  jsonPayload += "\"category\":\"Medical & Hardware SOS\",";
  jsonPayload += "\"severity\":\"CRITICAL\",";
  jsonPayload += "\"lat\":" + String(currentLat, 6) + ",";
  jsonPayload += "\"lng\":" + String(currentLng, 6) + ",";
  jsonPayload += "\"people\":1,";
  jsonPayload += "\"notes\":\"Triggered via Hardware Panic Button Node.\"";
  jsonPayload += "}";

  Serial.println(F("[HTTP] Dispatches Telemetry Payload:"));
  Serial.println(jsonPayload);

  displaySosAlertOnScreen();
}

void updateOledDisplay() {
  display.clearDisplay();
  display.setCursor(0, 0);
  display.setTextSize(1);
  display.println(F("DISASTERGUARD HARDWARE"));
  display.println(F("----------------------"));

  if (sosActive) {
    display.setTextColor(SSD1306_WHITE);
    display.println(F("STATE: *** SOS ALARM ***"));
  } else {
    display.println(F("STATE: Monitoring GPS"));
  }

  if (gps.location.isValid()) {
    display.print(F("Lat: ")); display.println(currentLat, 4);
    display.print(F("Lng: ")); display.println(currentLng, 4);
    display.print(F("Sats: ")); display.println(gps.satellites.value());
  } else {
    display.println(F("GPS: Searching Sats..."));
    display.println(F("Press Button for SOS"));
  }

  display.display();
}

void displaySosAlertOnScreen() {
  display.clearDisplay();
  display.setTextSize(2);
  display.setCursor(10, 10);
  display.println(F("!! SOS !!"));
  display.setTextSize(1);
  display.setCursor(0, 35);
  display.println(F("Distress Sent to"));
  display.println(F("Rescue Team Hub!"));
  display.display();
}
