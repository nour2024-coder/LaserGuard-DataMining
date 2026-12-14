LaserGuard - Analyse et Classification des Événements par Data Mining (3 DNI) realise par Nour Soltani

Ce projet applique des techniques de Data Mining aux journaux d'événements de LaserGuard, un système de sécurité périmétrique reposant uniquement sur un faisceau laser et un capteur LDR (sans capteur PIR).

Contexte et problématique

L'objectif principal est de vérifier s'il est possible de distinguer une intrusion humaine d'un passage d'animal / passage rapide ou d'une micro-coupure uniquement à partir de l'horodatage (timestamp), de l'état du faisceau (laser_broken) et de la durée d'interruption.

La carte matérielle ayant grillé avant la fin des essais physiques, le jeu de données laserguard_events.csv est généré par simulation horodatée reproductible. Aucun fichier firmware / code IoT (.ino, ESP8266/ESP32) n'est inclus dans ce dépôt : le périmètre ici est exclusivement l'analyse et la classification des événements par Data Mining.

1. Ingénierie des variables (Feature Engineering) et horodatage

À partir de timestamp et de laser_broken, les variables suivantes sont extraites et analysées :

duration_sec : durée continue d'interruption du faisceau laser (en secondes). Variable clé pour séparer les profils physiques :

Micro-coupure / bruit (brief_flicker) : < 0.5 s (insecte, poussière, vibration).

Passage rapide / animal (animal_or_normal_pass) : 0.5 s à 3.2 s (passage court sans arrêt).

Intrusion humaine (human_intrusion) : > 3.5 s ou franchissement lent/hésitant.

hour_of_day : heure de la journée (0 à 23) extraite de timestamp.

day_of_week : jour de la semaine (0 à 6) extrait de timestamp.

is_night : indicateur binaire (1 entre 23h00 et 05h59, 0 sinon). Une interruption prolongée la nuit est davantage associée à une intrusion humaine qu'en journée.

is_weekend : indicateur binaire (1 le week-end, samedi/dimanche ; 0 sinon).

time_since_last_event_sec : intervalle en secondes entre deux déclenchements consécutifs, utile pour repérer les séquences rapprochées (allers-retours, plusieurs passages) par rapport à un passage isolé.

2. Analyse exploratoire et corrélations

Avant l'entraînement des modèles, une exploration statistique évalue le comportement des variables et leur lien avec la cible (is_intrusion) :

Matrice de corrélation de Pearson (outputs/correlation_matrix.csv et outputs/correlation_matrix.png) : mesure la dépendance linéaire entre hour_of_day, day_of_week, is_night, is_weekend, duration_sec, time_since_last_event_sec et is_intrusion.

Analyse comparative Jour vs Nuit (is_night) : compare la durée moyenne des coupures et le taux d'intrusions entre la journée et la nuit.

3. Modèles et algorithmes de Data Mining

A. Partitionnement non supervisé : K-Means (k=3)

Prétraitement : standardisation avec StandardScaler sur hour_of_day, is_night, duration_sec et time_since_last_event_sec.

Évaluation et sortie : calcul du score de silhouette, statistiques descriptives par cluster et visualisation outputs/kmeans_clusters.png.

Comportement observé : isole bien les intrusions nocturnes longues dans un cluster dédié, mais certains passages restent mélangés entre passages normaux/animaux et intrusions en l'absence d'étiquettes.

B. Détection d'anomalies : Isolation Forest

Configuration : IsolationForest avec contamination=0.15 pour traiter les événements atypiques ou hors horaires comme des anomalies (-1).

Évaluation et sortie : tableau croisé avec is_intrusion et visualisation outputs/isolation_forest.png.

Comportement observé : repère efficacement les écarts marqués (coupures longues en pleine nuit), mais manque une partie des intrusions dont la durée reste proche d'un passage normal.

C. Classification supervisée : Random Forest

Méthodologie : découpage stratifié (75% entraînement / 25% test) pour prédire is_intrusion.

Évaluation et sortie : calcul de l'accuracy, de la matrice de confusion, de la précision, du rappel (recall), du F1-score, ainsi que de l'importance des variables (outputs/feature_importance.png).

4. Limites et perspective matérielle

Les performances élevées en classification proviennent des règles relativement nettes du générateur de simulation mis en place après le grillage de la carte matérielle. Sur un déploiement réel en extérieur, des chevauchements apparaîtraient entre un animal lent et un humain se déplaçant rapidement, réduisant la séparation nette observée en simulation.

5. Exécution du projet

python -m venv .venv
.venv\Scripts\activate.bat
pip install -r requirements.txt
python laserguard_mining.py


6. Structure des fichiers et sorties

Fichier d'entrée (données)

laserguard_events.csv : journal d'événements horodaté (timestamp, laser_broken, etc.) servant d'entrée au pipeline.

Fichiers du dépôt

laserguard_mining.py : script principal exécutant l'ingénierie des variables, l'analyse de corrélation, K-Means, Isolation Forest, Random Forest et la génération des sorties.

requirements.txt : dépendances Python du projet.

README.md : documentation technique du projet.

.gitignore : règles d'exclusion Git (dont .venv/).

Fichiers générés dans outputs/ (après exécution de laserguard_mining.py)

outputs/laserguard_analyzed.csv : jeu de données enrichi avec les variables calculées, les clusters et les scores/prédictions d'anomalies.

outputs/correlation_matrix.csv : matrice de corrélation de Pearson au format CSV.

outputs/correlation_matrix.png : représentation graphique de la matrice de corrélation.

outputs/kmeans_clusters.png : visualisation des clusters K-Means.

outputs/isolation_forest.png : visualisation des anomalies détectées par Isolation Forest.

outputs/feature_importance.png : graphique d'importance des variables pour Random Forest.