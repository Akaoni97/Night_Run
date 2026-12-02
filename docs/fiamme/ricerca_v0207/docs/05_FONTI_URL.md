# Fonti di ricerca tecnica · situazione al 29/11/2026

**Gerarchia dell'evidenza:** prima documentazione di costruttori ECU e case produttrici, poi didattica specialistica, poi contesto divulgativo. I parametri numerici di gameplay nelle altre sezioni non sono «dati misurati» su 205/V40/E36 e non vanno presentati come tali.

1. **MoTeC Technical Support**, «Checklist Engine Overrun Setup» (aggiornamento 10/12/2025): https://motec.zendesk.com/hc/en-gb/articles/14575174412815-Checklist-Engine-Overrun-Setup — transizione di overrun: ritardo d'anticipo, taglio carburante, ritorno all'iniezione. **Fonte primaria**.
2. **Haltech Support**, «Decel»: https://support.haltech.com/portal/en/kb/articles/decel — TPS/MAP, delay, fuel cut, isteresi, temperature/minimo/velocità/marcia. **Fonte primaria**.
3. **Hondata FlashPro**, «Pops and bangs FK8»: https://hondata.com/help/flashpro/pops_and_bangs_fk8.htm — extra fuel + ritardo accensione, durata, fuel cut delay in funzione di giri/marcia. **Fonte primaria**.
4. **Haltech**, «Engine Protection»: https://support.haltech.com/portal/en/kb/articles/engine-protection — metodi fuel/ignition cut e protezioni termiche. **Fonte primaria**.
5. **High Performance Academy**, «Effect of AFR and Ignition Timing on EGT»: https://www.hpacademy.com/previous-webinars/067-effect-of-afr-and-ignition-timing-on-egt/ — prove al banco su EGT, ritardo d'anticipo, anti-lag: attenzione all'inerzia termica. **Didattica specialistica con misure**.
6. **High Performance Academy**, «Engine Protection Strategies – Haltech Elite»: https://www.hpacademy.com/previous-webinars/253-engine-protection-strategies-haltech-elite/?vvst=0 — il taglio accensione può inviare carburante incombusto allo scarico, con effetti dannosi. **Didattica specialistica**.
7. **Texas Commission on Environmental Quality**, «Understanding Fire Hazards with Catalyst-Equipped Cars»: https://www.tceq.texas.gov/airquality/mobilesource/vetech/catfire.html — carburante incombusto nel catalizzatore, surriscaldamento e incendio. **Fonte pubblica per la sicurezza**.
8. **Garrett Motion**, «Turbo System Optimization»: https://www.garrettmotion.com/es/racing-and-performance/choosing-a-turbocharger/turbo-system-optimization/ — importanza della temperatura dei gas di scarico/turbina. **Costruttore**.
9. **MoTeC / High Performance Academy**, «Engine Overrun» tutorial: https://www.hpacademy.com/courses/motec-m1-software-tutorial/additional-functions-engine-overrun/ — differenza tra taglio carburante e ritardo di accensione. **Formazione specialistica**.
10. **MotorTrend**, «What Is Turbo Anti-Lag?»: https://www.motortrend.com/how-to/what-is-anti-lag — anti-lag non equivale a un semplice crackle tune; conseguenze su termica e durata. **Divulgazione specialistica**.
11. **Autoblog**, «Pops and Bangs: What's Making All the Flames and Noise?» (2026): https://www.autoblog.com/features/pops-and-bangs-whats-making-all-the-flames-and-noise — distinzione tra overrun e anti-lag e visibilità della fiamma. **Divulgazione**, non base per tarature.
12. **Walker Exhaust**, «Catalytic Converter FAQ»: https://federalmogul-prod-65a.adobecqms.net/content/loc-na/fmmp-walker/en_US/support/tech-tips/common-catalytic-converter-q-and-a.html — danni da mancata combustione e da troppo carburante nel catalizzatore. **Fabbricante componentistica**.

## Note metodologiche

- «Fiamma visibile» ≠ «rumore di pop»: possono esistere scoppiettii senza una fiamma visibile, specie dietro a catalizzatore e silenziatori.
- «Benzina ricca» non garantisce fuoco: servono combustibile, comburente, condizioni di ignizione e percorso di scarico idoneo.
- Un motore con ECU originale può eseguire fuel cut molto prima che si veda una fiamma. La finestra di eventi residui deve essere breve.
- Non esiste **un RPM universale** oltre il quale «deve» apparire una fiamma. I 5.000 giri attuali di Night Run sono una **soglia artistica** e non vanno confusi con una legge fisica.
- Le variabili quantitative proposte per gioco (0,1–0,8 s, intensità normalizzata, coefficienti di catalizzatore) sono **valori di progetto da calibrare**, non risultati misurati dalle fonti.
