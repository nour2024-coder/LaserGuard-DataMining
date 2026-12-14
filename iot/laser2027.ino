// Standalone ESP32 Laser Security System (No Firebase)

const int laserPin  = 1;   // TXD / GPIO 1
const int ldrPin    = 2;   // GPIO 2
const int ledPin    = 4;   // GPIO 4
const int buzzerPin = 5;   // GPIO 5

const int THRESHOLD = 2000;   // ESP32 ADC range: 0-4095

int intrusionCount = 0;
bool wasInterrupted = false;

void setup() {
  pinMode(ledPin, OUTPUT);
  pinMode(buzzerPin, OUTPUT);
  pinMode(laserPin, OUTPUT);

  digitalWrite(ledPin, LOW);
  digitalWrite(buzzerPin, LOW);
  digitalWrite(laserPin, HIGH);  // Laser ON
}

void loop() {
  int ldrValue = analogRead(ldrPin);
  bool beamBroken = ldrValue > THRESHOLD;

  digitalWrite(ledPin, beamBroken ? HIGH : LOW);
  digitalWrite(buzzerPin, beamBroken ? HIGH : LOW);

  if (beamBroken && !wasInterrupted) {
    intrusionCount++;
    wasInterrupted = true;
  } else if (!beamBroken && wasInterrupted) {
    wasInterrupted = false;
  }

  delay(100);
}