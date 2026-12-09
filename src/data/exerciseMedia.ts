// Auto-verified real human exercise demonstration media catalog (174/174 Fitbro exercises).
// Sources: Wger Open Exercise Archive (MP4), Wikimedia Commons (WebM / GIF / Photography), Free Exercise DB (Sequential Form Photography).

export type ExerciseMediaKind = 'video' | 'gif' | 'photo_sequence';

export interface ExerciseVideoSource {
  url: string;
  format: 'mp4' | 'webm';
  label: string;
}

export interface ExercisePhotoSet {
  startUrl: string;
  peakUrl?: string;
  labelStart: string;
  labelPeak?: string;
}

export interface ExerciseMediaEntry {
  exerciseId: string;
  kind: ExerciseMediaKind;
  videos?: ExerciseVideoSource[];
  gifUrl?: string;
  photos: ExercisePhotoSet;
  sourceAttribution: string;
}

export const EXERCISE_MEDIA: Record<string, ExerciseMediaEntry> = {
  "chest-bench-press": {
    "exerciseId": "chest-bench-press",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/73/cfb72002-898f-443a-a124-a0bce8a2e6ad.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/73/47859f3d-7cba-4faf-8ce5-62508fa97e20.MP4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/73/b773db70-143e-4957-bafd-16f9f06b0924.MP4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/73/636fc5a2-b156-4de7-9c1a-6f9ff8a74ccb.MP4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://wger.de/media/exercise-video/73/332ccc3a-dd4d-4f75-b8b3-ef9dac393f66.mp4",
        "format": "mp4",
        "label": "Gym Demo 5"
      },
      {
        "url": "https://wger.de/media/exercise-video/73/cecd0535-c81e-4b13-a3bf-a54aeb6e784f.mp4",
        "format": "mp4",
        "label": "Gym Demo 6"
      },
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/d/df/Bench_press_-_exercise_demonstration_video.webm",
        "format": "webm",
        "label": "Studio Demo 7"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Bench_Press_-_Medium_Grip/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Bench_Press_-_Medium_Grip/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "chest-incline-bench-press": {
    "exerciseId": "chest-incline-bench-press",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/538/1add5513-4c51-49d1-affe-e8ccfc6a4526.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/1773/616c91f9-2970-4632-958f-a41a4a699bdd.MP4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/8/80/Incline_press_-_exercise_demonstration_video.webm",
        "format": "webm",
        "label": "Studio Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Incline_Bench_Press_-_Medium_Grip/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Incline_Bench_Press_-_Medium_Grip/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "chest-decline-bench-press": {
    "exerciseId": "chest-decline-bench-press",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Barbell_Bench_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Barbell_Bench_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "str-chest-press": {
    "exerciseId": "str-chest-press",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/75/80b9ff28-2c65-4c3d-8dfd-ed573ed60d2c.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/75/9b11376f-ba10-4e74-b43d-fd22a077e960.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/75/289fad28-6abb-4d88-a398-78fd329ba289.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/75/2cfbe1d5-69d0-402f-98c7-73206fe4b234.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://wger.de/media/exercise-video/75/e0877b54-4a5a-483f-8783-173a836b6fba.mp4",
        "format": "mp4",
        "label": "Gym Demo 5"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Bench_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Bench_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "chest-incline-db-press": {
    "exerciseId": "chest-incline-db-press",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/537/e8987644-a057-43e4-a404-b9794dfe23ad.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Dumbbell_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Dumbbell_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "chest-fly": {
    "exerciseId": "chest-fly",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/238/8b5935a2-0cfb-4579-9e8f-40b6218d1d25.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Flyes/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Flyes/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "chest-cable-crossover": {
    "exerciseId": "chest-cable-crossover",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1690/b1e020da-fd83-4953-b3b0-248cdfae675b.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/1691/d6f679ac-5ab1-489b-97e5-2425d4606698.MP4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/1270/ba908bfe-ce54-4d14-be88-f5f5827761f0.MP4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Crossover/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Crossover/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "cal-pushups": {
    "exerciseId": "cal-pushups",
    "kind": "gif",
    "gifUrl": "https://upload.wikimedia.org/wikipedia/commons/8/8f/Pushups.gif",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pushups/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pushups/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "chest-decline-pushups": {
    "exerciseId": "chest-decline-pushups",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Push-Up/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Push-Up/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "chest-incline-pushups": {
    "exerciseId": "chest-incline-pushups",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Push-Up/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Push-Up/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "chest-diamond-pushups": {
    "exerciseId": "chest-diamond-pushups",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push-Ups_-_Close_Triceps_Position/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push-Ups_-_Close_Triceps_Position/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "cal-dips": {
    "exerciseId": "cal-dips",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/194/d039ec90-474d-47a9-a3ad-bf0b00828c82.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/194/5a211a6c-18e4-4a71-ba99-a957f5eb53b0.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/194/7bd969ea-a602-420b-ab92-607388f2f91b.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dips_-_Chest_Version/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dips_-_Chest_Version/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "chest-pec-deck": {
    "exerciseId": "chest-pec-deck",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Butterfly/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Butterfly/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "cal-pullups": {
    "exerciseId": "cal-pullups",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/475/11ab2a25-ca6b-481f-9161-1043c17e2534.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/1/15/Pull-ups_-_exercise_demonstration_video.webm",
        "format": "webm",
        "label": "Studio Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pullups/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pullups/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "cal-chinups": {
    "exerciseId": "cal-chinups",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Chin-Up/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Chin-Up/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "back-lat-pulldown": {
    "exerciseId": "back-lat-pulldown",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/355/f4e760e3-bc34-4aa1-a1b4-650a07338377.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Lat_Pulldown/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Lat_Pulldown/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "back-close-grip-pulldown": {
    "exerciseId": "back-close-grip-pulldown",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Close-Grip_Front_Lat_Pulldown/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Close-Grip_Front_Lat_Pulldown/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "back-seated-cable-row": {
    "exerciseId": "back-seated-cable-row",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1117/164a6d0d-dacf-44f3-81f1-8e74a35b0300.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/1117/b81d062c-e1ce-461d-8c1e-c7761e97a14d.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/512/ab5212dc-7bd7-499e-9cc1-c6449948fe1b.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/1928/8548f3aa-ea45-46ed-99d0-ebdf1b5c2dd1.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://wger.de/media/exercise-video/1928/d8be6b5f-b1c1-4ba2-9f78-2b9ac23556bb.mp4",
        "format": "mp4",
        "label": "Gym Demo 5"
      },
      {
        "url": "https://wger.de/media/exercise-video/1928/15baaad5-e272-4c98-8141-ad4d07ed6fee.mp4",
        "format": "mp4",
        "label": "Gym Demo 6"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Cable_Rows/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Cable_Rows/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "back-barbell-row": {
    "exerciseId": "back-barbell-row",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/83/3719fa1a-33f3-44f8-a521-44f26731f7cf.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/83/12124ca7-a180-47df-b7a8-98a5f0b6dd3d.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/83/087194df-3359-4137-a902-9f8d20a79d1f.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/448/00aeec11-15ff-4ce0-a880-b0f411632987.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/b/b2/Bent-over_row_-_exercise_demonstration_video.webm",
        "format": "webm",
        "label": "Studio Demo 5"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bent_Over_Barbell_Row/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bent_Over_Barbell_Row/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "str-db-row": {
    "exerciseId": "str-db-row",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Arm_Dumbbell_Row/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Arm_Dumbbell_Row/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "back-tbar-row": {
    "exerciseId": "back-tbar-row",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/T-Bar_Row_with_Handle/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/T-Bar_Row_with_Handle/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "back-chest-supported-row": {
    "exerciseId": "back-chest-supported-row",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Incline_Row/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Incline_Row/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "back-straight-arm-pulldown": {
    "exerciseId": "back-straight-arm-pulldown",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1726/5be24e07-c686-41e5-ba99-09155223bf89.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/1726/5225e2d2-7491-46d6-8fe4-935dadee9342.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/1726/ab84fb49-1811-4fb4-a1bb-e13dd25d3d01.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Straight-Arm_Pulldown/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Straight-Arm_Pulldown/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "back-extensions": {
    "exerciseId": "back-extensions",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hyperextensions_Back_Extensions/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hyperextensions_Back_Extensions/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "back-superman-hold": {
    "exerciseId": "back-superman-hold",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Superman/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Superman/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "back-reverse-snow-angels": {
    "exerciseId": "back-reverse-snow-angels",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Flyes_With_External_Rotation/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Flyes_With_External_Rotation/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "str-shoulder-press": {
    "exerciseId": "str-shoulder-press",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/567/ba7c85db-40f6-4dde-87f2-c44bc4ff2616.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/567/73530bff-ee9d-4334-b62a-c91ba8357f0e.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/567/2f18950d-186f-463d-9dcf-9b9d09fb9ec2.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/567/f8d771f9-492f-4743-a45d-747a3ef735ae.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://wger.de/media/exercise-video/567/ef747529-03d3-4cf1-8054-681b6913df44.mp4",
        "format": "mp4",
        "label": "Gym Demo 5"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Shoulder_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Shoulder_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "shd-arnold-press": {
    "exerciseId": "shd-arnold-press",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Arnold_Dumbbell_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Arnold_Dumbbell_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "shd-lateral-raises": {
    "exerciseId": "shd-lateral-raises",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/348/db747ec0-6f38-4735-a0e4-5e5048a7536c.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Side_Lateral_Raise/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Side_Lateral_Raise/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "shd-front-raises": {
    "exerciseId": "shd-front-raises",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/256/c45375e3-e0a6-4d1b-ac0d-0364c97e399f.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/256/3883f9b7-fa88-40b5-8d55-8e30b4c7da73.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/256/d89c8ebc-60dc-49ac-a10d-fdfb6e14ee9f.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/1731/9b6c6282-b62a-43aa-98a4-98f236e3a7ee.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Dumbbell_Raise/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Dumbbell_Raise/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "shd-rear-delt-fly": {
    "exerciseId": "shd-rear-delt-fly",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/82/47041d26-85e6-427c-93c0-2c8991aa32c1.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/82/8a184f93-3097-4bb7-8abf-6902a9e609ae.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/82/9f73d70f-3a98-4217-8721-1497b033e224.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/82/4ed0996f-7dcc-49b6-bb17-71a39e29e3bc.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Bent-Over_Rear_Delt_Raise/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Bent-Over_Rear_Delt_Raise/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "shd-face-pulls": {
    "exerciseId": "shd-face-pulls",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/222/8cce1853-e034-4953-8c41-0ba52b4442e7.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/222/4b173df5-6e30-4175-b3f7-5c70d254d9af.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Face_Pull/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Face_Pull/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "shd-reverse-pec-deck": {
    "exerciseId": "shd-reverse-pec-deck",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1775/a0d24896-15c7-402b-ab00-3c8289b62615.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/1775/4e40061f-6f69-4ba0-9938-af7081180401.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Machine_Flyes/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Machine_Flyes/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "shd-upright-rows": {
    "exerciseId": "shd-upright-rows",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/693/61140d65-3014-49b6-9d18-f98f71153e03.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/693/135c4611-8779-416e-9162-9f436b9dd094.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Upright_Barbell_Row/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Upright_Barbell_Row/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "shd-shrugs": {
    "exerciseId": "shd-shrugs",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/572/06aa0297-4619-45d5-bc25-90cce4979d1a.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/570/d79897e2-4593-4e50-8e8f-eb43a692c123.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Shrug/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Shrug/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "shd-external-rotations": {
    "exerciseId": "shd-external-rotations",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/External_Rotation/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/External_Rotation/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "shd-ytw-raises": {
    "exerciseId": "shd-ytw-raises",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Rear_Delt_Raise/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Rear_Delt_Raise/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "str-bicep-curls": {
    "exerciseId": "str-bicep-curls",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/92/4b2bd6aa-6104-48c1-a7db-4a333dc2aff0.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/91/1dc0dbef-ae06-4938-991a-65c24cde5c38.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/91/116bd377-03f1-4cbb-b766-0e7b71fedc77.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/91/0a3abb12-a716-490b-94b9-990cd7fc62a0.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Bicep_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Bicep_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "arm-hammer-curls": {
    "exerciseId": "arm-hammer-curls",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/272/90caa959-13da-4620-94cb-d99212158bb8.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hammer_Curls/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hammer_Curls/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "arm-preacher-curls": {
    "exerciseId": "arm-preacher-curls",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/465/be212721-5167-4a2f-9a16-70d8a8c5aec7.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/465/e514eea3-7d8a-4e97-a3c1-0557854cfe1c.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/465/994a909a-8780-4685-a131-d40075b010bf.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/584/b9e771b9-0a63-4157-9aa2-6c3ccbeccfc3.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://wger.de/media/exercise-video/584/3008fe51-d759-4085-bcb3-bbb855423eed.mp4",
        "format": "mp4",
        "label": "Gym Demo 5"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Preacher_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Preacher_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "arm-concentration-curls": {
    "exerciseId": "arm-concentration-curls",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Concentration_Curls/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Concentration_Curls/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "arm-incline-db-curls": {
    "exerciseId": "arm-incline-db-curls",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Dumbbell_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Dumbbell_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "arm-cable-curls": {
    "exerciseId": "arm-cable-curls",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/95/8294680f-3e56-4947-af14-9d66645dd8e2.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/95/22181867-591a-4e3a-a548-f6ac18c1df8e.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/95/0cee0adc-4317-4e86-8c98-260bdcac4a79.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Biceps_Cable_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Biceps_Cable_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "arm-triceps-pushdowns": {
    "exerciseId": "arm-triceps-pushdowns",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/660/8dd24e01-ea03-4140-9ffd-361f74ebe38f.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/660/be6eded8-0bbb-4590-8240-07fc3f1fee36.MP4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/1900/f7a3e1ae-0cc7-4988-a82e-58e7a5a8e215.MP4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/1900/007caf9d-6be0-4e9e-8b72-577a666d23e5.MP4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://wger.de/media/exercise-video/659/79051f8d-83b4-47e5-8397-234f6a7fde22.mp4",
        "format": "mp4",
        "label": "Gym Demo 5"
      },
      {
        "url": "https://wger.de/media/exercise-video/659/bef6b219-61db-4770-b824-c77213b6f300.mp4",
        "format": "mp4",
        "label": "Gym Demo 6"
      },
      {
        "url": "https://wger.de/media/exercise-video/803/1fddad2d-5db2-410c-bab4-e7de13de676b.mp4",
        "format": "mp4",
        "label": "Gym Demo 7"
      },
      {
        "url": "https://wger.de/media/exercise-video/803/73b90025-3e1e-4edf-bc40-95e94a5680c6.mp4",
        "format": "mp4",
        "label": "Gym Demo 8"
      },
      {
        "url": "https://wger.de/media/exercise-video/1969/27402ef5-fc94-4302-a913-f6dc17dec9a5.MP4",
        "format": "mp4",
        "label": "Gym Demo 9"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Pushdown/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Pushdown/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "str-tricep-ext": {
    "exerciseId": "str-tricep-ext",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/211/12fa59a1-5578-4b5c-bb23-f71bc98afa09.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/211/51160514-031e-45ef-a526-385b7d76dfbd.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/1513/fd300c18-73e5-4441-a863-833e5bde49a2.MP4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Dumbbell_Triceps_Extension/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Dumbbell_Triceps_Extension/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "arm-skull-crushers": {
    "exerciseId": "arm-skull-crushers",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/246/75eb8c88-922e-45c5-8be3-ac073f62b63f.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/246/b3f1101f-c5b3-4a36-9f0b-7c1b9448035b.MP4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/246/55465ec1-d5cd-4b69-9115-1594037c828c.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/246/0f5dd0d2-6c1e-4482-bdd5-6d4532e2e64d.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://wger.de/media/exercise-video/245/dc3e5939-7f95-44a1-8329-a62941d04a84.MP4",
        "format": "mp4",
        "label": "Gym Demo 5"
      },
      {
        "url": "https://wger.de/media/exercise-video/245/aa9632d2-91b1-4d6a-a07e-926a312a93c6.mp4",
        "format": "mp4",
        "label": "Gym Demo 6"
      },
      {
        "url": "https://wger.de/media/exercise-video/1480/c02011b0-2a2e-4fc1-a5d7-fb5c861b65ad.mp4",
        "format": "mp4",
        "label": "Gym Demo 7"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/EZ-Bar_Skullcrusher/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/EZ-Bar_Skullcrusher/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "arm-close-grip-bench": {
    "exerciseId": "arm-close-grip-bench",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Close-Grip_Barbell_Bench_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Close-Grip_Barbell_Bench_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "arm-triceps-kickbacks": {
    "exerciseId": "arm-triceps-kickbacks",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/655/e5cf126f-aec4-46af-9dc7-045a60c22def.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/655/da2fafdb-4925-4d70-87f4-55b9161e7423.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/655/ccc244f4-5963-40f0-9135-b215c3b173cb.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/655/349223a2-995e-48f4-bb96-d530c0f24022.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://wger.de/media/exercise-video/1509/2a423950-1004-4f5c-a36c-a94d66e40749.MP4",
        "format": "mp4",
        "label": "Gym Demo 5"
      },
      {
        "url": "https://wger.de/media/exercise-video/1509/95db3ece-0c67-401a-b1c2-8cb347912765.MP4",
        "format": "mp4",
        "label": "Gym Demo 6"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Tricep_Dumbbell_Kickback/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Tricep_Dumbbell_Kickback/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "arm-wrist-curls": {
    "exerciseId": "arm-wrist-curls",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Palms-Up_Dumbbell_Wrist_Curl_Over_A_Bench/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "arm-reverse-wrist-curls": {
    "exerciseId": "arm-reverse-wrist-curls",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Palms-Down_Wrist_Curl_Over_A_Bench/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Palms-Down_Wrist_Curl_Over_A_Bench/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "arm-farmers-walks": {
    "exerciseId": "arm-farmers-walks",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Farmers_Walk/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Farmers_Walk/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "arm-dead-hangs": {
    "exerciseId": "arm-dead-hangs",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One_Handed_Hang/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One_Handed_Hang/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "arm-reverse-curls": {
    "exerciseId": "arm-reverse-curls",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Barbell_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Barbell_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "arm-finger-extensions": {
    "exerciseId": "arm-finger-extensions",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Finger_Curls/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Finger_Curls/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "cal-squats": {
    "exerciseId": "cal-squats",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/615/341081aa-218d-4011-8e71-fe3ffde3a20e.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/615/4a49b327-60a9-4e14-838f-42146a0f8c47.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/615/85da86e9-0b89-49dc-b0ba-d7e19c9b6544.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/615/dbc67ee7-f6a1-4805-acc4-3303365fa72d.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bodyweight_Squat/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bodyweight_Squat/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "leg-front-squats": {
    "exerciseId": "leg-front-squats",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/257/01b07979-f498-45ec-b074-4b9bcac49f2d.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/257/82c06ee5-f231-49fc-9eee-77bbb68d8e58.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/257/2a94a916-5508-41d7-8a6f-d98baf3f085e.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/257/54f5350c-967a-4c2c-ac61-6f36ad48493a.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Barbell_Squat/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Barbell_Squat/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "leg-goblet-squats": {
    "exerciseId": "leg-goblet-squats",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Goblet_Squat/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Goblet_Squat/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "leg-extensions": {
    "exerciseId": "leg-extensions",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Extensions/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Extensions/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "leg-bulgarian-split-squats": {
    "exerciseId": "leg-bulgarian-split-squats",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1706/b49070e3-e460-4ad5-be17-fbcaa13ba6e9.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Split_Squat_with_Dumbbells/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Split_Squat_with_Dumbbells/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "cal-lunges": {
    "exerciseId": "cal-lunges",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/205/8b5acf7e-0e22-46d8-b5a9-6f7b4b94cfc5.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/205/93b5f6bd-bddc-4a47-9a7c-f1be45c52b1c.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/206/bbf28534-6771-4bb3-934a-e8a7cb7961b8.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/46/c029b425-3331-480e-9c40-a68a7fc39c15.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://wger.de/media/exercise-video/46/2c48bf6f-e1ba-406c-9a5e-48707abcf4c5.mp4",
        "format": "mp4",
        "label": "Gym Demo 5"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Lunges/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Lunges/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "leg-step-ups": {
    "exerciseId": "leg-step-ups",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Step_Ups/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Step_Ups/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "str-rdl": {
    "exerciseId": "str-rdl",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/507/b683ff23-5eb7-4631-bd82-12ca7cd61165.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/507/7dbdf3ed-cd14-4a1a-8906-3f8bde7b87f1.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/507/d665fe2c-ffc7-4479-af26-39a579593fa2.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Romanian_Deadlift/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Romanian_Deadlift/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "leg-curls": {
    "exerciseId": "leg-curls",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/366/b230ec0b-1c08-4578-9d27-7e7fd5ff6392.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/365/61c8c988-2a61-4254-b992-52f68b822eff.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/365/38db5fc0-9bbc-4747-bb97-aed6d9d9e999.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Leg_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Leg_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "leg-nordic-curls": {
    "exerciseId": "leg-nordic-curls",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Natural_Glute_Ham_Raise/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Natural_Glute_Ham_Raise/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "leg-good-mornings": {
    "exerciseId": "leg-good-mornings",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Good_Morning/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Good_Morning/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "leg-hip-thrusts": {
    "exerciseId": "leg-hip-thrusts",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/294/77b99a16-da82-4236-8f1c-54d51e8b9d57.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/294/c6cf78b8-25b8-4afe-854b-6d29af10fcc9.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Hip_Thrust/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Hip_Thrust/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "leg-glute-bridges": {
    "exerciseId": "leg-glute-bridges",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Glute_Bridge/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Glute_Bridge/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "leg-cable-kickbacks": {
    "exerciseId": "leg-cable-kickbacks",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Legged_Cable_Kickback/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Legged_Cable_Kickback/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "leg-sumo-squats": {
    "exerciseId": "leg-sumo-squats",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Kettlebell_Sumo_High_Pull/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Kettlebell_Sumo_High_Pull/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "leg-glute-lunges": {
    "exerciseId": "leg-glute-lunges",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Rear_Lunge/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Rear_Lunge/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "leg-standing-calf-raises": {
    "exerciseId": "leg-standing-calf-raises",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/622/53776e4d-a2f3-4042-b3c1-b0f2be2d99af.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/622/1eb8afcb-4c81-49d1-87be-bccec261473e.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Calf_Raises/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Calf_Raises/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "leg-seated-calf-raises": {
    "exerciseId": "leg-seated-calf-raises",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/590/aced4d22-1d08-49a0-90e8-09b2c07b7f00.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Calf_Raise/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Calf_Raise/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "leg-single-leg-calf-raises": {
    "exerciseId": "leg-single-leg-calf-raises",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Calf_Raise_On_A_Dumbbell/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Calf_Raise_On_A_Dumbbell/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "leg-hip-abduction": {
    "exerciseId": "leg-hip-abduction",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1748/a98aa4e6-59be-44f0-83a6-f389e7395d8a.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/1748/56056cd6-fa65-4e96-83c3-25410d71cd47.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Thigh_Abductor/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Thigh_Abductor/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "leg-hip-adduction": {
    "exerciseId": "leg-hip-adduction",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/12/a79a9c84-d84f-4152-a8f1-8c524343f0c3.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Thigh_Adductor/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Thigh_Adductor/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "leg-lateral-band-walks": {
    "exerciseId": "leg-lateral-band-walks",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Monster_Walk/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Monster_Walk/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "leg-clamshells": {
    "exerciseId": "leg-clamshells",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hip_Circles_prone/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hip_Circles_prone/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-crunches": {
    "exerciseId": "core-crunches",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Crunches/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Crunches/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-reverse-crunches": {
    "exerciseId": "core-reverse-crunches",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Crunch/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Crunch/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-bicycle-crunches": {
    "exerciseId": "core-bicycle-crunches",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Air_Bike/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Air_Bike/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "cal-leg-raises": {
    "exerciseId": "cal-leg-raises",
    "kind": "video",
    "videos": [
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/b/bf/Leg_raises_-_exercise_demonstration_video.webm",
        "format": "webm",
        "label": "Studio Demo"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Leg_Raises/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Leg_Raises/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "core-hanging-knee-raises": {
    "exerciseId": "core-hanging-knee-raises",
    "kind": "video",
    "videos": [
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/5/5e/Hanging_crunches_-_exercise_demonstration_video.webm",
        "format": "webm",
        "label": "Studio Demo"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hanging_Leg_Raise/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hanging_Leg_Raise/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "cal-planks": {
    "exerciseId": "cal-planks",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plank/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plank/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-side-planks": {
    "exerciseId": "core-side-planks",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Side_Bridge/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Side_Bridge/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-dead-bugs": {
    "exerciseId": "core-dead-bugs",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dead_Bug/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dead_Bug/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-bird-dogs": {
    "exerciseId": "core-bird-dogs",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://upload.wikimedia.org/wikipedia/commons/8/82/Bird_dog_exercise.jpg",
      "labelStart": "Reference Posture"
    },
    "sourceAttribution": "Wikimedia Commons"
  },
  "core-hollow-holds": {
    "exerciseId": "core-hollow-holds",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://upload.wikimedia.org/wikipedia/commons/5/59/Navasana_Boat_Pose_Yoga_Pose_%28cropped%29.jpg",
      "labelStart": "Reference Posture"
    },
    "sourceAttribution": "Wikimedia Commons"
  },
  "str-russian-twists": {
    "exerciseId": "str-russian-twists",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Russian_Twist/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Russian_Twist/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-mountain-climbers": {
    "exerciseId": "car-mountain-climbers",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Mountain_Climbers/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Mountain_Climbers/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-pallof-presses": {
    "exerciseId": "core-pallof-presses",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pallof_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pallof_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-cable-woodchoppers": {
    "exerciseId": "core-cable-woodchoppers",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Cable_Wood_Chop/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Cable_Wood_Chop/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "neck-isometric-flexion": {
    "exerciseId": "neck-isometric-flexion",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Face_Up_Plate_Neck_Resistance/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Face_Up_Plate_Neck_Resistance/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "neck-isometric-extension": {
    "exerciseId": "neck-isometric-extension",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Face_Down_Plate_Neck_Resistance/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Face_Down_Plate_Neck_Resistance/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "neck-lateral-flexion": {
    "exerciseId": "neck-lateral-flexion",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Isometric_Neck_Exercise_-_Sides/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Isometric_Neck_Exercise_-_Sides/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "neck-chin-tuck-stability": {
    "exerciseId": "neck-chin-tuck-stability",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Chin_To_Chest_Stretch/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Chin_To_Chest_Stretch/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-gentle-walking": {
    "exerciseId": "car-gentle-walking",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Trail_Running_Walking/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Trail_Running_Walking/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-walking": {
    "exerciseId": "car-walking",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Walking_Treadmill/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Walking_Treadmill/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-jogging": {
    "exerciseId": "car-jogging",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Jogging_Treadmill/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Jogging_Treadmill/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-running": {
    "exerciseId": "car-running",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Running_Treadmill/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Running_Treadmill/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-cycling": {
    "exerciseId": "car-cycling",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bicycling_Stationary/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bicycling_Stationary/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-jump-rope": {
    "exerciseId": "car-jump-rope",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rope_Jumping/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rope_Jumping/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-swimming": {
    "exerciseId": "car-swimming",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://upload.wikimedia.org/wikipedia/commons/f/fe/Swimming_400m_freestyle_2017-08-07_21.jpg",
      "labelStart": "Reference Posture"
    },
    "sourceAttribution": "Wikimedia Commons"
  },
  "car-rowing": {
    "exerciseId": "car-rowing",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rowing_Stationary/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rowing_Stationary/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-stair-climbing": {
    "exerciseId": "car-stair-climbing",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Stairmaster/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Stairmaster/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-jumping-jacks": {
    "exerciseId": "car-jumping-jacks",
    "kind": "video",
    "videos": [
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/f/f1/Jumping_Jacks-GcfADxQr0kI.webm",
        "format": "webm",
        "label": "Studio Demo"
      }
    ],
    "photos": {
      "startUrl": "https://upload.wikimedia.org/wikipedia/commons/3/35/A_display_of_Jumping_Jack_Cardio_Exercise_at_Orji_Flyover_Owerri%2C_Imo_State.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Star_Jump/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wikimedia Commons"
  },
  "cal-burpees": {
    "exerciseId": "cal-burpees",
    "kind": "video",
    "videos": [
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/a/a2/Burpee_How_To.webm",
        "format": "webm",
        "label": "Studio Demo"
      }
    ],
    "photos": {
      "startUrl": "https://upload.wikimedia.org/wikipedia/commons/7/7a/Airborne_Burpee.jpg",
      "peakUrl": "https://upload.wikimedia.org/wikipedia/commons/4/4f/Burpee_7_Land.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wikimedia Commons"
  },
  "car-high-knees": {
    "exerciseId": "car-high-knees",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Fast_Skipping/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Fast_Skipping/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-shadow-boxing": {
    "exerciseId": "car-shadow-boxing",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://upload.wikimedia.org/wikipedia/commons/1/16/Boxer_training.jpg",
      "peakUrl": "https://upload.wikimedia.org/wikipedia/commons/d/db/Soldiers_boxing_during_a_training_session_%28I0004869%29.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wikimedia Commons"
  },
  "flx-shoulder-mobility": {
    "exerciseId": "flx-shoulder-mobility",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Round_The_World_Shoulder_Stretch/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Round_The_World_Shoulder_Stretch/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "flx-hip-mobility": {
    "exerciseId": "flx-hip-mobility",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Kneeling_Hip_Flexor/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Kneeling_Hip_Flexor/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "flx-ankle-mobility": {
    "exerciseId": "flx-ankle-mobility",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ankle_Circles/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ankle_Circles/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "flx-thoracic-mobility": {
    "exerciseId": "flx-thoracic-mobility",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dynamic_Back_Stretch/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dynamic_Back_Stretch/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "flx-hamstring-flexibility": {
    "exerciseId": "flx-hamstring-flexibility",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/90_90_Hamstring/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/90_90_Hamstring/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "flx-quadriceps-stretching": {
    "exerciseId": "flx-quadriceps-stretching",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/All_Fours_Quad_Stretch/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/All_Fours_Quad_Stretch/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "flx-chest-stretching": {
    "exerciseId": "flx-chest-stretching",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Chest_And_Front_Of_Shoulder_Stretch/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Chest_And_Front_Of_Shoulder_Stretch/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "flx-lower-back": {
    "exerciseId": "flx-lower-back",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cat_Stretch/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cat_Stretch/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "flx-full-body": {
    "exerciseId": "flx-full-body",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Groin_and_Back_Stretch/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Groin_and_Back_Stretch/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "str-barbell-back-squat": {
    "exerciseId": "str-barbell-back-squat",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/615/341081aa-218d-4011-8e71-fe3ffde3a20e.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/615/4a49b327-60a9-4e14-838f-42146a0f8c47.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/615/85da86e9-0b89-49dc-b0ba-d7e19c9b6544.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/615/dbc67ee7-f6a1-4805-acc4-3303365fa72d.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/5/5c/Squat_-_exercise_demonstration_video.webm",
        "format": "webm",
        "label": "Studio Demo 5"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Squat/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Squat/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "str-conventional-deadlift": {
    "exerciseId": "str-conventional-deadlift",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/184/264851ae-0fa3-4ff8-9f55-4208c7fe1f2d.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/6/62/Deadlift_-_exercise_demonstration_video.webm",
        "format": "webm",
        "label": "Studio Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Deadlift/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Deadlift/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "str-barbell-overhead-press": {
    "exerciseId": "str-barbell-overhead-press",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/566/7e0d9484-1226-486c-9c57-990fac0e258a.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/687/5f488060-d579-42f3-b9db-a74f533a92e4.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/687/736a5e12-013b-4fdc-a053-c855757f706d.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/687/77ecfab0-3141-4ffb-bfa2-fbb61b9c78a9.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      },
      {
        "url": "https://upload.wikimedia.org/wikipedia/commons/6/69/Shoulder_press_-_exercise_demonstration_video.webm",
        "format": "webm",
        "label": "Studio Demo 5"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Shoulder_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Shoulder_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "func-box-jumps": {
    "exerciseId": "func-box-jumps",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Box_Jump_Multiple_Response/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Box_Jump_Multiple_Response/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "cal-plyo-pushups": {
    "exerciseId": "cal-plyo-pushups",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plyo_Push-up/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plyo_Push-up/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "cal-handstand-hold": {
    "exerciseId": "cal-handstand-hold",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Handstand_Push-Ups/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Handstand_Push-Ups/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "cal-muscle-up-prep": {
    "exerciseId": "cal-muscle-up-prep",
    "kind": "gif",
    "gifUrl": "https://upload.wikimedia.org/wikipedia/commons/5/58/Muscle-up.gif",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Muscle_Up/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Muscle_Up/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wikimedia Commons · Free Exercise DB (Public Domain)"
  },
  "cal-front-lever-tuck": {
    "exerciseId": "cal-front-lever-tuck",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Scapular_Pull-Up/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Scapular_Pull-Up/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "cal-lsit-hold": {
    "exerciseId": "cal-lsit-hold",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Knee_Hip_Raise_On_Parallel_Bars/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Knee_Hip_Raise_On_Parallel_Bars/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-treadmill-incline-walk": {
    "exerciseId": "car-treadmill-incline-walk",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Step_Mill/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Step_Mill/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "car-treadmill-intervals": {
    "exerciseId": "car-treadmill-intervals",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wind_Sprints/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wind_Sprints/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "flx-yoga-mobility-flow": {
    "exerciseId": "flx-yoga-mobility-flow",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dancers_Stretch/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dancers_Stretch/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "func-single-leg-balance": {
    "exerciseId": "func-single-leg-balance",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://upload.wikimedia.org/wikipedia/commons/4/42/Fitness_enthusiast_performs_a_single-leg_squat_exercise_in_an_indoor_gym_setting.jpg",
      "labelStart": "Reference Posture"
    },
    "sourceAttribution": "Wikimedia Commons"
  },
  "func-agility-skaters": {
    "exerciseId": "func-agility-skaters",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lateral_Bound/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lateral_Bound/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "func-kettlebell-swing": {
    "exerciseId": "func-kettlebell-swing",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Arm_Kettlebell_Swings/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Arm_Kettlebell_Swings/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-high-plank": {
    "exerciseId": "core-high-plank",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://upload.wikimedia.org/wikipedia/commons/e/ee/Plank.jpg",
      "labelStart": "Reference Posture"
    },
    "sourceAttribution": "Wikimedia Commons"
  },
  "core-reverse-plank": {
    "exerciseId": "core-reverse-plank",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Butt_Lift_Bridge/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Butt_Lift_Bridge/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-shoulder-tap-plank": {
    "exerciseId": "core-shoulder-tap-plank",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push_Up_to_Side_Plank/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push_Up_to_Side_Plank/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-plank-up-down": {
    "exerciseId": "core-plank-up-down",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Inchworm/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Inchworm/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "core-knee-plank": {
    "exerciseId": "core-knee-plank",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pelvic_Tilt_Into_Bridge/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pelvic_Tilt_Into_Bridge/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-chest-press": {
    "exerciseId": "mach-chest-press",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1694/f6e35627-9e39-4feb-92be-21e7837afe0c.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/379/8de493cd-9bed-4791-8260-1a11485452a0.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/379/2be931df-6a0f-4df8-bb6a-da245aaa8dca.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Bench_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Bench_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-incline-chest-press": {
    "exerciseId": "mach-incline-chest-press",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1660/af97b9ee-c20c-48d1-9618-c660cf9627c3.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Incline_Chest_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Incline_Chest_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-decline-chest-press": {
    "exerciseId": "mach-decline-chest-press",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Decline_Chest_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Decline_Chest_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-cable-chest-fly": {
    "exerciseId": "mach-cable-chest-fly",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1922/ca41bcdc-e07b-40d3-a8c5-49cc59713710.MP4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/1922/60c2aa49-58bb-46d8-9beb-da23ccd41657.MP4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Flat_Bench_Cable_Flyes/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Flat_Bench_Cable_Flyes/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-smith-bench-press": {
    "exerciseId": "mach-smith-bench-press",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Bench_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Bench_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-assisted-pullup": {
    "exerciseId": "mach-assisted-pullup",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/477/ad0da0a4-fe77-4c21-ba44-abb85a603f5f.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Band_Assisted_Pull-Up/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Band_Assisted_Pull-Up/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-assisted-chinup": {
    "exerciseId": "mach-assisted-chinup",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Underhand_Cable_Pulldowns/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Underhand_Cable_Pulldowns/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-back-extension": {
    "exerciseId": "mach-back-extension",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hyperextensions_With_No_Hyperextension_Bench/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hyperextensions_With_No_Hyperextension_Bench/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-shoulder-press": {
    "exerciseId": "mach-shoulder-press",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/543/4f3465ab-8ff8-445b-960e-8ac67ca53772.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/543/e21ae756-5ae8-4616-95d5-5f084b335db1.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/543/73d2d156-0e3d-4a2b-8849-a3365863e83a.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Shoulder_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Shoulder_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-lateral-raise": {
    "exerciseId": "mach-lateral-raise",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1744/252137db-e041-426c-8445-dc1278283e1d.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/1744/578887d2-b964-47f7-85a3-5bc77485c491.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Side_Lateral_Raise/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Side_Lateral_Raise/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-rear-delt-fly": {
    "exerciseId": "mach-rear-delt-fly",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1775/a0d24896-15c7-402b-ab00-3c8289b62615.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/1775/4e40061f-6f69-4ba0-9938-af7081180401.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Rear_Delt_Fly/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Rear_Delt_Fly/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-biceps-curl": {
    "exerciseId": "mach-biceps-curl",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Bicep_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Bicep_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-preacher-curl": {
    "exerciseId": "mach-preacher-curl",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/465/be212721-5167-4a2f-9a16-70d8a8c5aec7.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/465/e514eea3-7d8a-4e97-a3c1-0557854cfe1c.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/465/994a909a-8780-4685-a131-d40075b010bf.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Preacher_Curls/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Preacher_Curls/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-low-pulley-hammer-curl": {
    "exerciseId": "mach-low-pulley-hammer-curl",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/275/aa8b1e86-f7ab-45c1-8bc7-19275b47cacb.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/275/380b6f5a-73ca-4a8f-afaa-1cca5740599c.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Hammer_Curls_-_Rope_Attachment/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Hammer_Curls_-_Rope_Attachment/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-triceps-extension": {
    "exerciseId": "mach-triceps-extension",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Triceps_Extension/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Triceps_Extension/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-assisted-dip": {
    "exerciseId": "mach-assisted-dip",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dip_Machine/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dip_Machine/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-leg-press": {
    "exerciseId": "mach-leg-press",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/371/bbc36231-27d3-4038-97eb-29c8c28b4c42.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/371/01bbfa4a-634b-483c-a111-9e5cd904832a.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/371/ead7ed04-41e9-46f2-86c4-72694229ba72.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      },
      {
        "url": "https://wger.de/media/exercise-video/374/4f1ab810-83fd-44c7-9587-71b569781102.mp4",
        "format": "mp4",
        "label": "Gym Demo 4"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Press/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Press/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-hack-squat": {
    "exerciseId": "mach-hack-squat",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1414/c2928ee4-f89a-458c-aa44-eadc36049a17.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/375/1fcfdc66-ccf4-4561-aa19-d0713a0bb262.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/375/042c0c50-5186-439f-acd7-653880231508.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hack_Squat/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hack_Squat/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-smith-squat": {
    "exerciseId": "mach-smith-squat",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/1747/7af1d939-4e91-40ad-85f0-07cd809597c9.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/1747/562c66ec-4428-4fad-9b6f-802270d6f81a.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      },
      {
        "url": "https://wger.de/media/exercise-video/341/cef007d0-38a1-4534-a7f9-bed5309e0c95.mp4",
        "format": "mp4",
        "label": "Gym Demo 3"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Squat/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Squat/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-pendulum-squat": {
    "exerciseId": "mach-pendulum-squat",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Machine_Squat/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Machine_Squat/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-lying-leg-curl": {
    "exerciseId": "mach-lying-leg-curl",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/365/61c8c988-2a61-4254-b992-52f68b822eff.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/365/38db5fc0-9bbc-4747-bb97-aed6d9d9e999.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Leg_Curls/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Leg_Curls/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-standing-leg-curl": {
    "exerciseId": "mach-standing-leg-curl",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/367/0ddd1e5c-678d-46da-b732-989e19504ed8.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/367/514f8af8-876e-43c5-9b44-54c984d94f88.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Leg_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Leg_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-cable-leg-curl": {
    "exerciseId": "mach-cable-leg-curl",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Band_Hamstring_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Band_Hamstring_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-hip-thrust": {
    "exerciseId": "mach-hip-thrust",
    "kind": "video",
    "videos": [
      {
        "url": "https://wger.de/media/exercise-video/294/77b99a16-da82-4236-8f1c-54d51e8b9d57.mp4",
        "format": "mp4",
        "label": "Gym Demo 1"
      },
      {
        "url": "https://wger.de/media/exercise-video/294/c6cf78b8-25b8-4afe-854b-6d29af10fcc9.mp4",
        "format": "mp4",
        "label": "Gym Demo 2"
      }
    ],
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Hip_Raise/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Hip_Raise/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Wger Open Exercise Archive (CC BY-SA) · Free Exercise DB (Public Domain)"
  },
  "mach-glute-kickback": {
    "exerciseId": "mach-glute-kickback",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Glute_Kickback/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Glute_Kickback/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-glute-drive": {
    "exerciseId": "mach-glute-drive",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Single_Leg_Glute_Bridge/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Single_Leg_Glute_Bridge/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-leg-press-calf-raise": {
    "exerciseId": "mach-leg-press-calf-raise",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Calf_Press_On_The_Leg_Press_Machine/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Calf_Press_On_The_Leg_Press_Machine/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-cable-hip-adduction": {
    "exerciseId": "mach-cable-hip-adduction",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Hip_Adduction/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Hip_Adduction/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-cable-hip-abduction": {
    "exerciseId": "mach-cable-hip-abduction",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hip_Extension_with_Bands/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hip_Extension_with_Bands/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-ab-crunch": {
    "exerciseId": "mach-ab-crunch",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ab_Crunch_Machine/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ab_Crunch_Machine/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-rotary-torso": {
    "exerciseId": "mach-rotary-torso",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Torso_Rotation/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Torso_Rotation/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-cable-crunch": {
    "exerciseId": "mach-cable-crunch",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Crunch/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Crunch/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-captains-chair": {
    "exerciseId": "mach-captains-chair",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Parallel_Bar_Dip/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Parallel_Bar_Dip/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-roman-chair": {
    "exerciseId": "mach-roman-chair",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Weighted_Ball_Hyperextension/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Weighted_Ball_Hyperextension/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-cable-wrist-curls": {
    "exerciseId": "mach-cable-wrist-curls",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Wrist_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Wrist_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-cable-reverse-wrist-curls": {
    "exerciseId": "mach-cable-reverse-wrist-curls",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Dumbbell_Palms-Down_Wrist_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Dumbbell_Palms-Down_Wrist_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  },
  "mach-grip-trainer": {
    "exerciseId": "mach-grip-trainer",
    "kind": "photo_sequence",
    "photos": {
      "startUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Palm-Up_Barbell_Wrist_Curl/0.jpg",
      "peakUrl": "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Palm-Up_Barbell_Wrist_Curl/1.jpg",
      "labelPeak": "Peak Movement",
      "labelStart": "Starting Position"
    },
    "sourceAttribution": "Free Exercise DB (Public Domain)"
  }
};

export function getExerciseMedia(exerciseId: string): ExerciseMediaEntry | undefined {
  return EXERCISE_MEDIA[exerciseId];
}
