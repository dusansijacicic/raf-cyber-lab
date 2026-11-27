// Promotivni deo o Računarskom fakultetu.
// Fotografije: originali u materijali/slike-original, web verzije pravi
// scripts/make-raf-media.py u public/raf. Opisi programa, datumi i aktivnosti
// za srednjoškolce preuzeti su sa raf.edu.rs (latinica) na dan rafReviewedAt.
// Datume upisa proveri pre svakog predavanja.
export const rafReviewedAt = '2026-11-27';
export type RafTopic = 'programs' | 'life' | 'join';
export type RafPhoto = { src: string; alt: string; position?: string };
export type RafProgram = { name: string; level: string; tags: string; summary: string; security?: boolean; photo: RafPhoto; url: string };

const programBase = 'https://raf.edu.rs/studijski-programi';
export const rafPrograms: RafProgram[] = [
  { name: 'Računarske nauke', level: 'Akademske · 4 god.', tags: 'softver · baze · mašinsko učenje', summary: 'Složen softver sa bazama podataka, sistemski softver i operativni sistemi, inteligentni sistemi sa mašinskim učenjem i obrada velikih količina podataka.', photo: { src: './raf/rn-pokazivaci.jpg', alt: 'Studentkinja crta niz i pokazivače na grafičkoj tabli' }, url: `${programBase}/osnovne-akademske-studije/racunarske-nauke-osnovne-studije/?pismo=lat` },
  { name: 'Računarsko inženjerstvo', level: 'Akademske · 4 god.', tags: 'cloud · IoT · roboti i dronovi', summary: 'Složeni računarski sistemi — distribuirani, cloud i Internet stvari — i softver za inteligentne sisteme kao što su roboti, dronovi i autonomna vozila.', photo: { src: './raf/ri-elektronika.jpg', alt: 'Ruka povezuje žice i LED diode na protobordu' }, url: `${programBase}/osnovne-akademske-studije/racunarsko-inzenjerstvo-osnovne-studije/?pismo=lat` },
  { name: 'Softversko inženjerstvo', level: 'Akademske · 4 god.', tags: 'arhitekture · kvalitet · bezbednost', summary: 'Projektovanje i razvoj kvalitetnog softvera: softverski procesi, savremene arhitekture i platforme za pouzdano i bezbedno izvršavanje programa.', security: true, photo: { src: './raf/si-laboratorija.jpg', alt: 'Studenti programiraju u računarskoj laboratoriji', position: '50% 60%' }, url: `${programBase}/osnovne-akademske-studije/softversko-inzenjerstvo-osnovne-studije/?pismo=lat` },
  { name: 'Informacioni sistemi', level: 'Akademske · 4 god.', tags: 'podaci · analitika · poslovanje', summary: 'Projektovanje i integracija informacionih sistema, skladištenje podataka i analitika velikih podataka, povezani sa poslovnim procesima.', photo: { src: './raf/is-laboratorija.jpg', alt: 'Studenti kucaju za računarima u laboratoriji' }, url: `${programBase}/osnovne-akademske-studije/informacioni-sistemi-osnovne-studije/?pismo=lat` },
  { name: 'Multimedijalni dizajn', level: 'Akademske · 4 god.', tags: 'grafika · animacija · zvuk', summary: 'Vizuelne i audio umetnosti uz računar: grafički dizajn, tipografija, fotografija, animacija, interaktivni mediji i dizajn zvuka.', photo: { src: './raf/md-kamera.jpg', alt: 'Snimanje kamerom na stativu', position: '50% 35%' }, url: `${programBase}/osnovne-akademske-studije/multimedijalni-dizajn-osnovne-studije/?pismo=lat` },
  { name: 'Informacione tehnologije', level: 'Strukovne · 3 god.', tags: 'mreže · administracija · bezbednost', summary: 'Računarski sistemi i mreže, njihova administracija i zaštita, podrška korisnicima, baze podataka i veb aplikacije — praktično orijentisani predmeti.', security: true, photo: { src: './raf/it-terminal.jpg', alt: 'Laptop sa komandnom linijom pored servera' }, url: `${programBase}/osnovne-strukovne-studije/informacione-tehnologije-strukovne-studije/?pismo=lat` }
];

export const rafLife: { title: string; caption: string; photo: RafPhoto }[] = [
  { title: 'RAF Game Dev Club', caption: 'Prostor za razvoj igara · powered by Nordeus', photo: { src: './raf/game-dev-club.jpg', alt: 'Zid sa natpisom RAF Game Dev Club', position: '65% 50%' } },
  { title: 'Igre u Unity-ju', caption: 'C# skripta na monitoru, scena na laptopu', photo: { src: './raf/game-dev-unity.jpg', alt: 'Monitori sa C# kodom i laptop sa Unity scenom', position: '50% 55%' } },
  { title: 'Arduino radionica', caption: 'Žice, pločice i kod koji ih pokreće', photo: { src: './raf/radionica-arduino.jpg', alt: 'Mentor sa studentkinjama povezuje Arduino komponente' } },
  { title: 'Muzički studio', caption: 'Snimanje i obrada zvuka', photo: { src: './raf/muzicki-studio.jpg', alt: 'Mikseta u muzičkom studiju' } },
  { title: 'Multimedijalni dizajn', caption: 'Od digitalne skice do otiska', photo: { src: './raf/md-sito-stampa.jpg', alt: 'Dvoje studenata podiže ram za sito štampu', position: '40% 50%' } },
  { title: 'Elektronika + dizajn', caption: 'Pločice, kamere i žice u jednom radu', photo: { src: './raf/robot-instalacija.jpg', alt: 'Figura robota od elektronskih pločica i žica', position: '50% 30%' } }
];

export const rafJoin: { icon: 'trophy' | 'seminar' | 'prep' | 'exam'; title: string; text: string }[] = [
  { icon: 'trophy', title: 'RAF Challenge 2027', text: 'Takmičenje za srednjoškolce je počelo.' },
  { icon: 'seminar', title: 'RAF IT Days', text: 'Testiranje za 17. IT seminar traje do 31. marta 2027.' },
  { icon: 'prep', title: 'Pripremna nastava', text: 'Informatika: 1. 10. 2026 – 14. 6. 2027.\nMatematika: 20. 2. – 24. 4. 2027.' },
  { icon: 'exam', title: 'Prijemni ispit, jun 2027.', text: 'Matematika 12. juna, informatika 13. juna.\nŠkola do 40 bodova + prijemni do 60.' }
];

export const rafLinks = {
  home: 'https://raf.edu.rs/?pismo=lat',
  upis: 'https://raf.edu.rs/upis/upis-na-osnovne-akademske-studije/'
};
export const rafNextLevels = 'Posle osnovnih: master akademske i master strukovne studije, pa doktorske studije.';
export const rafPhotos = [...rafPrograms.map(p => p.photo.src), ...rafLife.map(p => p.photo.src), './raf/it-tastature.jpg', './raf/raf-laboratorija.jpg', './raf/raf-logo.svg', './raf/raf-logo-belo.svg', './raf/raf-znak-belo.svg', './raf/raf-znak.svg'];
