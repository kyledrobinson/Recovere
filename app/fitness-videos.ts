export interface FitnessVideo {
  id: string;
  title: string;
  creator: string;
  sourceUrl: string;
  region: string;
  category: string;
  description: string;
  keywords: string;
}

export const fitnessVideos: readonly FitnessVideo[] = [
  {
    id:'nhs-strength-resistance',title:'Strength and resistance workouts',creator:'NHS Fitness Studio',
    sourceUrl:'https://www.nhs.uk/live-well/exercise/strength-and-resistance/',
    region:'Full body',category:'Strength',keywords:'arm leg glute core warmup',
    description:'A collection with separate videos for arms, legs, glutes, and core.',
  },
  {
    id:'nhs-home-cardio',title:'10-minute cardio workout',creator:'NHS Better Health',
    sourceUrl:'https://www.nhs.uk/better-health/get-active/home-workout-videos/#video-10-minute-cardio-workout',
    region:'Full body',category:'Cardio',keywords:'home aerobic',
    description:'Follow-along cardio on the NHS home workout page.',
  },
  {
    id:'nhs-pilates-yoga',title:'Pilates and yoga videos',creator:'NHS Fitness Studio',
    sourceUrl:'https://www.nhs.uk/live-well/exercise/pilates-and-yoga/',
    region:'Full body',category:'Mobility',keywords:'pilates yoga balance flexibility',
    description:'A selection of instructor-led videos, including beginner Pilates and flow yoga.',
  },
  {
    id:'squat-university-ankle',title:'Ankle mobility and tibial rotation for squats',creator:'Squat University',
    sourceUrl:'https://www.youtube.com/watch?v=rpoNKFtpr-4',
    region:'Foot and ankle',category:'Mobility',keywords:'squat dorsiflexion lower leg',
    description:'A coaching demonstration focused on ankle motion and squat depth.',
  },
  {
    id:'conor-harris-squat',title:'How to optimize your squat for your body',creator:'Conor Harris',
    sourceUrl:'https://www.youtube.com/watch?v=7tbu0bJsVBA',
    region:'Lower body',category:'Technique',keywords:'squat stance hips legs',
    description:'A coaching video about adjusting squat technique to the individual.',
  },
];
