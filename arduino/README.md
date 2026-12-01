# DisasterGuard - Arduino / ESP32 Hardware SOS Panic Node

This folder contains the complete Arduino C++ source code (`.ino`) for building a portable physical **Emergency Panic Button Node**.

---

## 🛠️ Required Hardware Components

1. **Microcontroller**: ESP32 Development Board (or Arduino UNO / Nano)
2. **GPS Module**: NEO-6M GPS Module (with ceramic antenna)
3. **Display**: 0.96 inch SSD1306 I2C OLED Display (128x64 resolution)
4. **Panic Button**: Momentary Push Button Switch
5. **Buzzer**: 5V Active Piezo Buzzer
6. **Strobe LED**: Red 5mm LED + 220Ω resistor
7. **Breadboard & Jumper Wires**

---

## 🔌 Hardware Wiring Diagram (ESP32)

| Component | Component Pin | ESP32 Pin | Note |
|---|---|---|---|
| **NEO-6M GPS** | TX | GPIO 16 (RX2) | Serial GPS Data |
| **NEO-6M GPS** | RX | GPIO 17 (TX2) | Serial GPS Commands |
| **NEO-6M GPS** | VCC | 3.3V / 5V | Power |
| **NEO-6M GPS** | GND | GND | Ground |
| **OLED Display** | SDA | GPIO 21 | I2C Data |
| **OLED Display** | SCL | GPIO 22 | I2C Clock |
| **OLED Display** | VCC | 3.3V | Power |
| **OLED Display** | GND | GND | Ground |
| **Panic Button** | Terminal 1 | GPIO 4 | Internal Pull-Up enabled |
| **Panic Button** | Terminal 2 | GND | Ground |
| **Buzzer** | Positive (+) | GPIO 5 | Audible Siren |
| **Buzzer** | Negative (-) | GND | Ground |
| **Alert LED** | Anode (+) | GPIO 2 | Strobe Light |
| **Alert LED** | Cathode (-) | GND (via 220Ω) | Ground |

---

## 💻 Arduino IDE Setup Instructions

1. Open **Arduino IDE**.
2. Go to **Tools ➔ Manage Libraries...** and install the following libraries:
   - `TinyGPS++` by Mikal Hart
   - `Adafruit SSD1306` by Adafruit
   - `Adafruit GFX Library` by Adafruit
3. Open `arduino/disaster_sos_node.ino`.
4. Select board: **ESP32 Dev Module** (or **Arduino Uno**).
5. Select Port and click **Upload**.

---

## 📡 Web Integration
When the panic button is pressed, the node generates a JSON distress telemetry payload formatted as:
```json
{
  "category": "Medical & Hardware SOS",
  "severity": "CRITICAL",
  "lat": 28.613900,
  "lng": 77.209000,
  "people": 1,
  "notes": "Triggered via Hardware Panic Button Node."
}
```
This payload can be sent via Wi-Fi (HTTP POST), GSM SIM800L, or LoRa directly to the **DisasterGuard** rescue command console!
