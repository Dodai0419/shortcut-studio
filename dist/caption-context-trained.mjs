// Generated ES module replica of data/caption-context.v2.json. Attribution: vendor/caption-context/NOTICE.txt.
export const CONTEXT_TRAINED = {
  "version": 2,
  "sources": [
    {
      "id": "ugtphon-ko",
      "url": "https://github.com/naver-ai/UGTPHON/tree/ef0d5a09c2ea1874c7206020f875cbd9cfea2f54/ko",
      "revision": "ef0d5a09c2ea1874c7206020f875cbd9cfea2f54",
      "license": "Apache-2.0"
    },
    {
      "id": "ipa-dict-ko",
      "url": "https://github.com/open-dict-data/ipa-dict/blob/89430482089cb919503f3268a70ed67c815f8a02/data/ko.txt",
      "revision": "89430482089cb919503f3268a70ed67c815f8a02",
      "license": "CC-BY-SA-4.0"
    },
    {
      "id": "songys-chatbot",
      "url": "https://huggingface.co/datasets/songys/ChatbotData/tree/a2b2f8e0544c2bdb948677c355cf092bb48e8c2e",
      "revision": "a2b2f8e0544c2bdb948677c355cf092bb48e8c2e",
      "license": "CC-BY-SA-4.0"
    },
    {
      "id": "zeroth-small",
      "url": "https://www.openslr.org/40/",
      "revision": "536b0662742c02347bc0e980a01041f333bce120",
      "license": "CC-BY-4.0",
      "modelId": "Systran/faster-whisper-small",
      "decodeOptions": {
        "language": "ko",
        "beam_size": 3,
        "word_timestamps": true,
        "vad_filter": true,
        "vad_parameters": {
          "min_silence_duration_ms": 380
        },
        "condition_on_previous_text": false
      },
      "computeType": "int8"
    },
    {
      "id": "assembly-163",
      "url": "https://law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1024573529",
      "revision": "국회법 제163조, 법률 21883",
      "license": "Korean Copyright Act Article 7 (Korean statute text)"
    },
    {
      "id": "assembly-164",
      "url": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=251467",
      "revision": "국회법 제164조, lsiSeq 251467",
      "license": "Korean Copyright Act Article 7 (Korean statute text)"
    },
    {
      "id": "local-government",
      "url": "https://www.law.go.kr/lsInfoP.do?lsiSeq=276357",
      "revision": "지방자치법 제90조·제98조, lsiSeq 276357",
      "license": "Korean Copyright Act Article 7 (Korean statute text)"
    }
  ],
  "policy": {
    "minimumPhraseCount": 2,
    "minimumContextCount": 3,
    "minimumAsrCount": 2,
    "minimumAsrSpeakers": 2,
    "minimumAsrUtterances": 2
  },
  "seeds": [
    {
      "id": "dismissal-cause",
      "target": "제명될",
      "aliases": [
        "제 명대"
      ],
      "right": [
        "사유"
      ],
      "blockers": [
        "대학교",
        "대학명",
        "명대사",
        "작품",
        "책 제목"
      ],
      "source": "curated-context"
    },
    {
      "id": "scatter-phrase",
      "target": "뿔뿔이",
      "aliases": [
        "물뿌리",
        "뿔뿌리"
      ],
      "left": [
        "국회의원들이 다",
        "의원들이 모두",
        "의원들이 다",
        "사람들이 다",
        "사람들이",
        "학생들이",
        "시민들이",
        "관중이"
      ],
      "right": [
        "흩어"
      ],
      "blockers": [
        "호스",
        "물총",
        "분무",
        "물뿌리개",
        "화분",
        "스프링클러"
      ],
      "source": "curated-context"
    },
    {
      "id": "negotiation-phrase",
      "target": "이견을",
      "aliases": [
        "이경을"
      ],
      "left": [
        "협상에서",
        "협의에서",
        "회담에서",
        "양측의",
        "서로의"
      ],
      "right": [
        "좁혀",
        "좁혔",
        "좁히"
      ],
      "blockers": [
        "카메라",
        "화각",
        "렌즈",
        "촬영"
      ],
      "source": "curated-context"
    },
    {
      "id": "outline-phrase",
      "target": "윤곽이",
      "aliases": [
        "윤각이"
      ],
      "left": [
        "사건의",
        "계획의",
        "사업의",
        "정책의",
        "전체적인",
        "구체적인"
      ],
      "right": [
        "드러나",
        "드러났",
        "드러난"
      ],
      "source": "curated-context"
    },
    {
      "id": "help-phrase",
      "target": "벗고",
      "aliases": [
        "벋고"
      ],
      "left": [
        "발"
      ],
      "right": [
        "나서",
        "나섰"
      ],
      "blockers": [
        "발을 뻗",
        "신발",
        "발가락"
      ],
      "source": "curated-context"
    },
    {
      "id": "joint-discussion",
      "target": "맞대고",
      "aliases": [
        "맞데고"
      ],
      "left": [
        "머리를"
      ],
      "right": [
        "논의",
        "의논",
        "상의",
        "토론"
      ],
      "source": "curated-context"
    }
  ],
  "entries": [
    {
      "entryId": "corpus-가고",
      "targetTokens": [
        "가고"
      ],
      "counts": {
        "phrase": 58
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "보러"
            ],
            "count": 3
          },
          {
            "tokens": [
              "여행"
            ],
            "count": 3
          },
          {
            "tokens": [
              "노래방"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "싶어"
            ],
            "count": 26
          },
          {
            "tokens": [
              "싶다"
            ],
            "count": 19
          },
          {
            "tokens": [
              "싶은"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠ɡo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가기",
      "targetTokens": [
        "가기"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "집에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "회사"
            ],
            "count": 2
          },
          {
            "tokens": [
              "결혼식"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "싫어"
            ],
            "count": 6
          },
          {
            "tokens": [
              "싫다"
            ],
            "count": 3
          },
          {
            "tokens": [
              "좋은"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠ɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가끔",
      "targetTokens": [
        "가끔"
      ],
      "counts": {
        "phrase": 17
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가슴이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "고도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그녀는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "따로"
            ],
            "count": 2
          },
          {
            "tokens": [
              "궁금해"
            ],
            "count": 1
          },
          {
            "tokens": [
              "궁금해져"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠k͈ɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가노",
      "targetTokens": [
        "가노"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "드디어"
            ],
            "count": 10
          }
        ],
        "right": [
          {
            "tokens": [
              "크크크"
            ],
            "count": 10
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠no̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가는",
      "targetTokens": [
        "가는"
      ],
      "counts": {
        "phrase": 28
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "마음"
            ],
            "count": 3
          },
          {
            "tokens": [
              "자주"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가능하면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "게"
            ],
            "count": 4
          },
          {
            "tokens": [
              "중"
            ],
            "count": 4
          },
          {
            "tokens": [
              "건"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠nɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가능",
      "targetTokens": [
        "가능"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거"
            ],
            "count": 4
          },
          {
            "tokens": [
              "결혼하기"
            ],
            "count": 2
          },
          {
            "tokens": [
              "간섭"
            ],
            "count": 1
          }
        ],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "ka̠nɯŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가다",
      "targetTokens": [
        "가다"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "안"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나쁜쪽"
            ],
            "count": 1
          },
          {
            "tokens": [
              "않다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "거든"
            ],
            "count": 1
          },
          {
            "tokens": [
              "냅두다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠da̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가도",
      "targetTokens": [
        "가도"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나서"
            ],
            "count": 2
          },
          {
            "tokens": [
              "군대"
            ],
            "count": 1
          },
          {
            "tokens": [
              "도쿄대"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "괜찮을까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기다리겠다더니"
            ],
            "count": 1
          },
          {
            "tokens": [
              "늦지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠do̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가만히",
      "targetTokens": [
        "가만히"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "베이비붐세대"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시간들을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "연락하고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "있어도"
            ],
            "count": 2
          },
          {
            "tokens": [
              "내려놓고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "놔두다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠ma̠nʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가면",
      "targetTokens": [
        "가면"
      ],
      "counts": {
        "phrase": 20
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "대학"
            ],
            "count": 2
          },
          {
            "tokens": [
              "치과"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "돈"
            ],
            "count": 2
          },
          {
            "tokens": [
              "좋겠지"
            ],
            "count": 2
          },
          {
            "tokens": [
              "갈수록"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠mjʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가슴",
      "targetTokens": [
        "가슴"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만큼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없으면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "아픈"
            ],
            "count": 6
          },
          {
            "tokens": [
              "뛰는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "끝이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠sʰɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가야",
      "targetTokens": [
        "가야"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "대학"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어디까지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이사"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "하나"
            ],
            "count": 2
          },
          {
            "tokens": [
              "끝이보일지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "되는데"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠ja̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가요",
      "targetTokens": [
        "가요"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같이"
            ],
            "count": 3
          },
          {
            "tokens": [
              "군대를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남기고"
            ],
            "count": 1
          }
        ],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "ka̠jo"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가자",
      "targetTokens": [
        "가자"
      ],
      "counts": {
        "phrase": 4
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "시원하게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "피크닉"
            ],
            "count": 1
          },
          {
            "tokens": [
              "한강"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "우울증갤로"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠d͡ʑa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가장",
      "targetTokens": [
        "가장"
      ],
      "counts": {
        "phrase": 34
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "게"
            ],
            "count": 3
          },
          {
            "tokens": [
              "사람이"
            ],
            "count": 3
          },
          {
            "tokens": [
              "자신이"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "어려운"
            ],
            "count": 2
          },
          {
            "tokens": [
              "중요한"
            ],
            "count": 2
          },
          {
            "tokens": [
              "확실한"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠d͡ʑa̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가족",
      "targetTokens": [
        "가족"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "님"
            ],
            "count": 1
          },
          {
            "tokens": [
              "벌써"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아닌지"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "여행"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같아"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말고는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠d͡ʑo̞k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-가지",
      "targetTokens": [
        "가지"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "곳까지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "세"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어디로"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "마세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이상이죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠d͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-간첩",
      "targetTokens": [
        "간첩"
      ],
      "counts": {
        "phrase": 4
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "짱깨"
            ],
            "count": 2
          },
          {
            "tokens": [
              "전라도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "존재하는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "빼박임"
            ],
            "count": 1
          },
          {
            "tokens": [
              "새끼네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "새끼랑"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠nt͡ɕʰʌ̹p̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-갈등",
      "targetTokens": [
        "갈등"
      ],
      "counts": {
        "phrase": 4
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "갈라치기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만남과"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사이에서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "교사"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대폭발"
            ],
            "count": 1
          },
          {
            "tokens": [
              "중"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠ɭdɯŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-갈수록",
      "targetTokens": [
        "갈수록"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "날이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "왜"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "더"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나빠지고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "더보고싶고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠ɭsʰuɾo̞k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-감기",
      "targetTokens": [
        "감기"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "마음"
            ],
            "count": 1
          },
          {
            "tokens": [
              "비싼데"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "조심하세요"
            ],
            "count": 3
          },
          {
            "tokens": [
              "갈렸나봐요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "같애"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠mɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-감사합니다",
      "targetTokens": [
        "감사합니다"
      ],
      "counts": {
        "phrase": 4
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "대통령님"
            ],
            "count": 1
          },
          {
            "tokens": [
              "물어주시다니"
            ],
            "count": 1
          },
          {
            "tokens": [
              "칭찬"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "조선인"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠msʰa̠ɦa̠mnida̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-감정",
      "targetTokens": [
        "감정"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "느끼는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만큼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사랑이라는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "교란일"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기복"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기복이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠md͡ʑʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-감히",
      "targetTokens": [
        "감히"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "기분은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "센징따위"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어딜"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가늠하지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "넘볼"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠mʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-갑자기",
      "targetTokens": [
        "갑자기"
      ],
      "counts": {
        "phrase": 43
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같으면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개당황했잖아"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "연락이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "거부감"
            ],
            "count": 1
          },
          {
            "tokens": [
              "공식"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠p̚t͡ɕ͈a̠ɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-강아지",
      "targetTokens": [
        "강아지"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 3
          },
          {
            "tokens": [
              "키우고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "키울"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠ŋa̠d͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-같다",
      "targetTokens": [
        "같다"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거"
            ],
            "count": 2
          },
          {
            "tokens": [
              "것"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "개조선"
            ],
            "count": 1
          },
          {
            "tokens": [
              "걍"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남은"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠t̚t͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-같은",
      "targetTokens": [
        "같은"
      ],
      "counts": {
        "phrase": 70
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거"
            ],
            "count": 5
          },
          {
            "tokens": [
              "것"
            ],
            "count": 3
          },
          {
            "tokens": [
              "친구"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "반"
            ],
            "count": 5
          },
          {
            "tokens": [
              "거"
            ],
            "count": 3
          },
          {
            "tokens": [
              "느낌"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠tʰɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-같음",
      "targetTokens": [
        "같음"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "것"
            ],
            "count": 3
          },
          {
            "tokens": [
              "로망"
            ],
            "count": 1
          },
          {
            "tokens": [
              "얼것"
            ],
            "count": 1
          }
        ],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "ka̠tʰɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-같이",
      "targetTokens": [
        "같이"
      ],
      "counts": {
        "phrase": 116
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나"
            ],
            "count": 4
          },
          {
            "tokens": [
              "저도"
            ],
            "count": 3
          },
          {
            "tokens": [
              "때"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "가보세요"
            ],
            "count": 4
          },
          {
            "tokens": [
              "놀아요"
            ],
            "count": 4
          },
          {
            "tokens": [
              "가요"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ka̠t͡ɕʰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-개월",
      "targetTokens": [
        "개월"
      ],
      "counts": {
        "phrase": 25
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "년"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "째"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가량의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "넘어가네"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɛ̝wʌ̹ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-거울",
      "targetTokens": [
        "거울"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "당장"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "앞에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "보고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "속에"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kʌ̹uɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-거의",
      "targetTokens": [
        "거의"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "관련해서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나만"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다가왔습니다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kʌ̹ɰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-거지",
      "targetTokens": [
        "거지"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "뭐하는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "결혼하는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뜯어내는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사실상"
            ],
            "count": 1
          },
          {
            "tokens": [
              "전업주부의"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kʌ̹d͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-거짓말",
      "targetTokens": [
        "거짓말"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나한테"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자들의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "못하겠어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "적당히"
            ],
            "count": 1
          },
          {
            "tokens": [
              "좀"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kʌ̹d͡ʑinma̠ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-거쳐",
      "targetTokens": [
        "거쳐"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "심사를"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "의결로써"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-걱정",
      "targetTokens": [
        "걱정"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "노후"
            ],
            "count": 1
          },
          {
            "tokens": [
              "바뀌니"
            ],
            "count": 1
          },
          {
            "tokens": [
              "세상"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "돼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말아요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "벌써"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kʌ̹k̚t͡ɕ͈ʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-건강",
      "targetTokens": [
        "건강"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "생각해서"
            ],
            "count": 2
          },
          {
            "tokens": [
              "걱정되겠네요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "빨리"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kʌ̹nɡa̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-검색",
      "targetTokens": [
        "검색"
      ],
      "counts": {
        "phrase": 4
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사진"
            ],
            "count": 1
          },
          {
            "tokens": [
              "인터넷"
            ],
            "count": 1
          },
          {
            "tokens": [
              "정흥채"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "해보고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "해보세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "해보셈"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kʌ̹msʰɛ̝k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-게임",
      "targetTokens": [
        "게임"
      ],
      "counts": {
        "phrase": 19
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "닌텐도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "방탈출"
            ],
            "count": 1
          },
          {
            "tokens": [
              "새로운"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "더빙"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때문에"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "k͈e̞im"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-겨우",
      "targetTokens": [
        "겨우"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이제"
            ],
            "count": 3
          },
          {
            "tokens": [
              "그래도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "베터리"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "번호를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "일주일"
            ],
            "count": 1
          },
          {
            "tokens": [
              "하루"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kjʌ̹u"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-결과",
      "targetTokens": [
        "결과"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "좋은"
            ],
            "count": 3
          },
          {
            "tokens": [
              "임용"
            ],
            "count": 1
          },
          {
            "tokens": [
              "존나"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "있을"
            ],
            "count": 3
          },
          {
            "tokens": [
              "발표"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kjʌ̹ɭɡwa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-결국",
      "targetTokens": [
        "결국"
      ],
      "counts": {
        "phrase": 56
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "걸러가는거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기다렸다가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "더"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "또"
            ],
            "count": 3
          },
          {
            "tokens": [
              "이렇게"
            ],
            "count": 3
          },
          {
            "tokens": [
              "이별"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kjʌ̹ɭɡuk̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-결정",
      "targetTokens": [
        "결정"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아직"
            ],
            "count": 1
          },
          {
            "tokens": [
              "제작"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "내리기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "데이터"
            ],
            "count": 1
          },
          {
            "tokens": [
              "못"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kjʌ̹ɭd͡ʑʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-결혼",
      "targetTokens": [
        "결혼"
      ],
      "counts": {
        "phrase": 43
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "것처럼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그녀의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그래서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "전에"
            ],
            "count": 4
          },
          {
            "tokens": [
              "가능해"
            ],
            "count": 2
          },
          {
            "tokens": [
              "준비하면서"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kjʌ̹ɾβo̞n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-결혼식",
      "targetTokens": [
        "결혼식"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "달에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그녀의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "천만원"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "날짜"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "거르는거지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kjʌ̹ɾβo̞nɕʰik̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-경상도",
      "targetTokens": [
        "경상도"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "되다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "얘기고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "원래"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람"
            ],
            "count": 1
          },
          {
            "tokens": [
              "새끼"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kjʌ̹ŋsʰa̠ŋdo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-경우",
      "targetTokens": [
        "경우"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "못따라가는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "저기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "타는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그나마"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많음"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kjʌ̹ŋu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-계속",
      "targetTokens": [
        "계속"
      ],
      "counts": {
        "phrase": 97
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같은데"
            ],
            "count": 2
          },
          {
            "tokens": [
              "중인데"
            ],
            "count": 2
          },
          {
            "tokens": [
              "학교에서"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "좋아해도"
            ],
            "count": 3
          },
          {
            "tokens": [
              "그"
            ],
            "count": 2
          },
          {
            "tokens": [
              "보고"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kje̞sʰo̞k̚",
          "ke̞sʰo̞k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-고맙다",
      "targetTokens": [
        "고맙다"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다닌다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "달달하다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "귀염둥아"
            ],
            "count": 1
          },
          {
            "tokens": [
              "리얼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미안하다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ko̞ma̠p̚t͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-고민",
      "targetTokens": [
        "고민"
      ],
      "counts": {
        "phrase": 22
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남자친구가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "너도"
            ],
            "count": 2
          },
          {
            "tokens": [
              "대한"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "끝의"
            ],
            "count": 2
          },
          {
            "tokens": [
              "돼"
            ],
            "count": 2
          },
          {
            "tokens": [
              "있니"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ko̞min"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-고백",
      "targetTokens": [
        "고백"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "놀러가는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "로맨틱한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람한테"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "받고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받았어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받으면"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ko̞bɛ̝k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-고생",
      "targetTokens": [
        "고생"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "마음"
            ],
            "count": 4
          },
          {
            "tokens": [
              "맘"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "많았어요"
            ],
            "count": 5
          },
          {
            "tokens": [
              "많았죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ko̞sʰɛ̝ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-고양이",
      "targetTokens": [
        "고양이"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "버려"
            ],
            "count": 1
          },
          {
            "tokens": [
              "중세시대때"
            ],
            "count": 1
          },
          {
            "tokens": [
              "집에도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "동영상"
            ],
            "count": 1
          },
          {
            "tokens": [
              "애"
            ],
            "count": 1
          },
          {
            "tokens": [
              "있으면"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ko̞ja̠ŋi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-공무원",
      "targetTokens": [
        "공무원"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "시험"
            ],
            "count": 2
          },
          {
            "tokens": [
              "괜찮겠지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "되고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ko̞ŋmuwʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-공부",
      "targetTokens": [
        "공부"
      ],
      "counts": {
        "phrase": 27
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "시험"
            ],
            "count": 3
          },
          {
            "tokens": [
              "때"
            ],
            "count": 2
          },
          {
            "tokens": [
              "일이랑"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "좀"
            ],
            "count": 3
          },
          {
            "tokens": [
              "시작해도"
            ],
            "count": 2
          },
          {
            "tokens": [
              "안해도"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ko̞ŋbu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-공시",
      "targetTokens": [
        "공시"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "준비하는데"
            ],
            "count": 2
          },
          {
            "tokens": [
              "붙자"
            ],
            "count": 1
          },
          {
            "tokens": [
              "준비"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ko̞ŋɕʰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-과연",
      "targetTokens": [
        "과연"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "결혼준비하면서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "좋아하는게"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "돌아올까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사랑이였을까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "윤썩렬"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kwa̠jʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-과일",
      "targetTokens": [
        "과일"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "선물이랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "신선한"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "먹고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "바구니"
            ],
            "count": 1
          },
          {
            "tokens": [
              "식해"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kwa̠iɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-관계",
      "targetTokens": [
        "관계"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사실"
            ],
            "count": 1
          },
          {
            "tokens": [
              "애매한"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "딱히"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어떻게"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kwa̠nɡje̞",
          "kwa̠nɡe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-관리",
      "targetTokens": [
        "관리"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "몸"
            ],
            "count": 1
          },
          {
            "tokens": [
              "배관"
            ],
            "count": 1
          },
          {
            "tokens": [
              "선거"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "꾸준히"
            ],
            "count": 1
          },
          {
            "tokens": [
              "비비"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kwa̠ɭʎi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-관심",
      "targetTokens": [
        "관심"
      ],
      "counts": {
        "phrase": 25
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나한테"
            ],
            "count": 5
          },
          {
            "tokens": [
              "어떻게"
            ],
            "count": 2
          },
          {
            "tokens": [
              "여자한테"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "없는"
            ],
            "count": 5
          },
          {
            "tokens": [
              "있는"
            ],
            "count": 5
          },
          {
            "tokens": [
              "가"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kwa̠nɕʰim"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-괜찮다",
      "targetTokens": [
        "괜찮다"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "먹다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "나는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "센징"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kwɛ̝nt͡ɕʰa̠ntʰa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-괜찮은",
      "targetTokens": [
        "괜찮은"
      ],
      "counts": {
        "phrase": 27
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "건"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기준"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "줄"
            ],
            "count": 7
          },
          {
            "tokens": [
              "사람"
            ],
            "count": 4
          },
          {
            "tokens": [
              "거"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kwɛ̝nt͡ɕʰa̠nɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-괜히",
      "targetTokens": [
        "괜히"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "뒤틀려서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안좋아서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "연락은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "거품무는거지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기다렸어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기분"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kwɛ̝nʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-교육부-장관이",
      "targetTokens": [
        "교육부",
        "장관이"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "따지면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "이미"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [
        {
          "heardTokens": [
            "교육보장관이"
          ],
          "count": 1,
          "speakers": 1,
          "utterances": 1,
          "sourceId": "zeroth-small",
          "modelId": "Systran/faster-whisper-small",
          "revision": "536b0662742c02347bc0e980a01041f333bce120"
        }
      ],
      "origin": "observed-asr"
    },
    {
      "entryId": "corpus-구분",
      "targetTokens": [
        "구분"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "목적도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "백임"
            ],
            "count": 1
          },
          {
            "tokens": [
              "진품"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "못하는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사라짐"
            ],
            "count": 1
          },
          {
            "tokens": [
              "짓기"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kubun"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-국가",
      "targetTokens": [
        "국가"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "맡는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "부동산"
            ],
            "count": 1
          },
          {
            "tokens": [
              "빨갱이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "빨갱이인"
            ],
            "count": 1
          },
          {
            "tokens": [
              "성장동력"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어디"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kuk̚k͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-군대",
      "targetTokens": [
        "군대"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "감옥"
            ],
            "count": 1
          },
          {
            "tokens": [
              "랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "발치몽"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가거든"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "갔다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kundɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-군량미-확보",
      "targetTokens": [
        "군량미",
        "확보"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "년치"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "지시와"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [
        {
          "heardTokens": [
            "군량",
            "미역고"
          ],
          "count": 1,
          "speakers": 1,
          "utterances": 1,
          "sourceId": "zeroth-small",
          "modelId": "Systran/faster-whisper-small",
          "revision": "536b0662742c02347bc0e980a01041f333bce120"
        }
      ],
      "origin": "observed-asr"
    },
    {
      "entryId": "corpus-굳이",
      "targetTokens": [
        "굳이"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "아니라"
            ],
            "count": 1
          },
          {
            "tokens": [
              "응응"
            ],
            "count": 1
          },
          {
            "tokens": [
              "인사는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "개로"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kud͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-귀엽다",
      "targetTokens": [
        "귀엽다"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "여자"
            ],
            "count": 1
          },
          {
            "tokens": [
              "존나"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좋아하다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "진심으로"
            ],
            "count": 1
          },
          {
            "tokens": [
              "크크크"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɥijʌ̹p̚t͈a̠",
          "kyjʌ̹p̚t͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그냥",
      "targetTokens": [
        "그냥"
      ],
      "counts": {
        "phrase": 111
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그냥"
            ],
            "count": 2
          },
          {
            "tokens": [
              "내가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "오늘도"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "나는"
            ],
            "count": 5
          },
          {
            "tokens": [
              "쉬고"
            ],
            "count": 4
          },
          {
            "tokens": [
              "다"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɲja̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그녀",
      "targetTokens": [
        "그녀"
      ],
      "counts": {
        "phrase": 20
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내일"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가지자는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나와준"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "생각에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "덕에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생각만"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɲjʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그대",
      "targetTokens": [
        "그대"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그리운"
            ],
            "count": 1
          },
          {
            "tokens": [
              "못하는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시간"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯdɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그대로",
      "targetTokens": [
        "그대로"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "글"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "레시피"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가져온거아님"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가지고와서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "돌아오지는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯdɛ̝ɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그동안",
      "targetTokens": [
        "그동안"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "제가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "감정적으로"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마음"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯdo̞ŋa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그래",
      "targetTokens": [
        "그래"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나올라"
            ],
            "count": 1
          },
          {
            "tokens": [
              "먹으라고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안되네"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그러자"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɾɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그래도",
      "targetTokens": [
        "그래도"
      ],
      "counts": {
        "phrase": 34
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "끝났는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "닫아버렸는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "연락왔네"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "후회는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "겨우"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɾɛ̝do̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그래서",
      "targetTokens": [
        "그래서"
      ],
      "counts": {
        "phrase": 17
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "감동했다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "두명이라"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안쓰럽고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "결혼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "단골손님들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "디카프리오"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɾɛ̝sʰʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그러면",
      "targetTokens": [
        "그러면"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "벌써"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생각나고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "돼요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "안돼요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같이도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɾʌ̹mjʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그런",
      "targetTokens": [
        "그런"
      ],
      "counts": {
        "phrase": 81
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그저"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "놓쳐서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사람"
            ],
            "count": 11
          },
          {
            "tokens": [
              "것"
            ],
            "count": 6
          },
          {
            "tokens": [
              "경우가"
            ],
            "count": 4
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɾʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그럼",
      "targetTokens": [
        "그럼"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "생각"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어크크크크"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없잖아"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "거기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "괜찮아질"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나머지도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɾʌ̹m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그렇게",
      "targetTokens": [
        "그렇게"
      ],
      "counts": {
        "phrase": 58
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "짝사랑이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "궁금해서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그러는거지"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "될"
            ],
            "count": 2
          },
          {
            "tokens": [
              "만드나봐요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "만들어요"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɾʌ̹kʰe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그렇지",
      "targetTokens": [
        "그렇지"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "단계라서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "씹상타치라"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "않아요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "뭐"
            ],
            "count": 1
          },
          {
            "tokens": [
              "않을거란"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɾʌ̹t͡ɕʰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그리고",
      "targetTokens": [
        "그리고"
      ],
      "counts": {
        "phrase": 32
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "재회"
            ],
            "count": 3
          },
          {
            "tokens": [
              "이별"
            ],
            "count": 2
          },
          {
            "tokens": [
              "국회"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "이별"
            ],
            "count": 3
          },
          {
            "tokens": [
              "헤어짐"
            ],
            "count": 2
          },
          {
            "tokens": [
              "극복"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɾiɡo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그림",
      "targetTokens": [
        "그림"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "크크크크크크크크크크크"
            ],
            "count": 1
          },
          {
            "tokens": [
              "한폭의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그린거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯɾim"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그만",
      "targetTokens": [
        "그만"
      ],
      "counts": {
        "phrase": 25
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이제"
            ],
            "count": 9
          },
          {
            "tokens": [
              "좀"
            ],
            "count": 2
          },
          {
            "tokens": [
              "날짜를"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "두고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "마셔야지"
            ],
            "count": 2
          },
          {
            "tokens": [
              "깨고싶어"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯma̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그만큼",
      "targetTokens": [
        "그만큼"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "행복이었는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "확보해야"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "관심있고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "모으시는거예요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사랑했던"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯma̠nkxɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-그저",
      "targetTokens": [
        "그저"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "견디세"
            ],
            "count": 1
          },
          {
            "tokens": [
              "화칼"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그런"
            ],
            "count": 2
          },
          {
            "tokens": [
              "견디는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "똥"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯd͡ʑʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-극복",
      "targetTokens": [
        "극복"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "귀차니즘을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그리고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이별"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "방법"
            ],
            "count": 2
          },
          {
            "tokens": [
              "연락"
            ],
            "count": 1
          },
          {
            "tokens": [
              "하셔야해요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯk̚p͈o̞k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-근데",
      "targetTokens": [
        "근데"
      ],
      "counts": {
        "phrase": 26
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "기정사실임"
            ],
            "count": 1
          },
          {
            "tokens": [
              "변함"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보내니까"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "왜"
            ],
            "count": 2
          },
          {
            "tokens": [
              "진짜"
            ],
            "count": 2
          },
          {
            "tokens": [
              "내지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯnde̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-근처",
      "targetTokens": [
        "근처"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "곳"
            ],
            "count": 1
          },
          {
            "tokens": [
              "닦음"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "산에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "싹다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈkɯːnt͡ɕʰʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-금방",
      "targetTokens": [
        "금방"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나머지도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "배우면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "나아졌다니"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나아질"
            ],
            "count": 1
          },
          {
            "tokens": [
              "낫고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kɯmba̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-기념일",
      "targetTokens": [
        "기념일"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "둘만의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "헤어진"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "따지지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kiɲjʌ̹miɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-기본",
      "targetTokens": [
        "기본"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "건"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미국은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "근육"
            ],
            "count": 1
          },
          {
            "tokens": [
              "레벨이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "매너라고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kibo̞n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-기분",
      "targetTokens": [
        "기분"
      ],
      "counts": {
        "phrase": 39
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "혼자인"
            ],
            "count": 2
          },
          {
            "tokens": [
              "경우는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "괜히"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "전환"
            ],
            "count": 3
          },
          {
            "tokens": [
              "좋아"
            ],
            "count": 3
          },
          {
            "tokens": [
              "꿀꿀해"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kibun"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-기성세대",
      "targetTokens": [
        "기성세대"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "문제"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "기득권"
            ],
            "count": 1
          },
          {
            "tokens": [
              "배워가면서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뽑히기"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kisʰʌ̹ŋsʰe̞dɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-기숙사",
      "targetTokens": [
        "기숙사"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내일"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "가야돼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "괜찮을까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "들어가"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kisʰuks͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-기억",
      "targetTokens": [
        "기억"
      ],
      "counts": {
        "phrase": 17
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "날"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "안나"
            ],
            "count": 3
          },
          {
            "tokens": [
              "속에서"
            ],
            "count": 2
          },
          {
            "tokens": [
              "못"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kiʌ̹k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-길이",
      "targetTokens": [
        "길이"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "알"
            ],
            "count": 4
          },
          {
            "tokens": [
              "이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "감출"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "없나봐요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나에게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kiɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-깊은",
      "targetTokens": [
        "깊은"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "누구든"
            ],
            "count": 1
          },
          {
            "tokens": [
              "더"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마음이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가봐요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "곳까지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "공부할"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kipʰɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-까지",
      "targetTokens": [
        "까지"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "낭만"
            ],
            "count": 1
          },
          {
            "tokens": [
              "노모"
            ],
            "count": 1
          },
          {
            "tokens": [
              "늦게"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "겸했는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마라"
            ],
            "count": 1
          },
          {
            "tokens": [
              "밥"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "k͈a̠d͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-꺼억",
      "targetTokens": [
        "꺼억"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "똥꾸녕"
            ],
            "count": 1
          },
          {
            "tokens": [
              "실제로"
            ],
            "count": 1
          },
          {
            "tokens": [
              "크크"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "개꿀잼인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이런말"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [
        {
          "heardTokens": [
            "꺼어억"
          ],
          "count": 1,
          "sourceId": "ugtphon-ko"
        }
      ],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-꼬추",
      "targetTokens": [
        "꼬추"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나는"
            ],
            "count": 5
          }
        ],
        "right": [
          {
            "tokens": [
              "집어넣는"
            ],
            "count": 5
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "k͈o̞t͡ɕʰu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-꽃다발",
      "targetTokens": [
        "꽃다발"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "있는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "선물"
            ],
            "count": 3
          },
          {
            "tokens": [
              "말고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말려봐야지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "k͈o̞t̚t͈a̠ba̠ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-꾸준히",
      "targetTokens": [
        "꾸준히"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "관리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사이라면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생각해서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "감정을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "약"
            ],
            "count": 1
          },
          {
            "tokens": [
              "연락을"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "k͈ud͡ʑunʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-나라",
      "targetTokens": [
        "나라"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나쁜"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "니들"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "대한민국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "돈"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "na̠ɾa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-나쁜",
      "targetTokens": [
        "나쁜"
      ],
      "counts": {
        "phrase": 27
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "정말"
            ],
            "count": 2
          },
          {
            "tokens": [
              "갑자기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기분"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사람이네요"
            ],
            "count": 4
          },
          {
            "tokens": [
              "사람"
            ],
            "count": 2
          },
          {
            "tokens": [
              "생각"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "na̠p͈ɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-나은",
      "targetTokens": [
        "나은"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "더"
            ],
            "count": 6
          },
          {
            "tokens": [
              "나보다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내일은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "내일이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "하루일"
            ],
            "count": 2
          },
          {
            "tokens": [
              "모습을"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "na̠ɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-나이",
      "targetTokens": [
        "나이"
      ],
      "counts": {
        "phrase": 19
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "꼰대"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미국"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "차이는"
            ],
            "count": 4
          },
          {
            "tokens": [
              "차이"
            ],
            "count": 3
          },
          {
            "tokens": [
              "때문에"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "na̠i"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-날씨",
      "targetTokens": [
        "날씨"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "오늘"
            ],
            "count": 2
          },
          {
            "tokens": [
              "게시하다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내일"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좋았으면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "죽인다"
            ],
            "count": 2
          },
          {
            "tokens": [
              "건조한"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "na̠ɭɕ͈i"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-남자",
      "targetTokens": [
        "남자"
      ],
      "counts": {
        "phrase": 50
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 13
          },
          {
            "tokens": [
              "그"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그런"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "어때"
            ],
            "count": 4
          },
          {
            "tokens": [
              "때문에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "만나고"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "na̠md͡ʑa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-남자친구",
      "targetTokens": [
        "남자친구"
      ],
      "counts": {
        "phrase": 29
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너무했던"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만난"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "어떡해"
            ],
            "count": 2
          },
          {
            "tokens": [
              "계속"
            ],
            "count": 1
          },
          {
            "tokens": [
              "교회"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "na̠md͡ʑa̠t͡ɕʰinɡu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-남친",
      "targetTokens": [
        "남친"
      ],
      "counts": {
        "phrase": 29
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "여자애가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "군인"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나만"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "깬다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때문에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "멀어진"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "na̠mt͡ɕʰin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-내가",
      "targetTokens": [
        "내가"
      ],
      "counts": {
        "phrase": 200
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "사람한테"
            ],
            "count": 2
          },
          {
            "tokens": [
              "이러는"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 32
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 15
          },
          {
            "tokens": [
              "더"
            ],
            "count": 5
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "nɛ̝ɡa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-내일",
      "targetTokens": [
        "내일"
      ],
      "counts": {
        "phrase": 38
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나"
            ],
            "count": 2
          },
          {
            "tokens": [
              "짝남"
            ],
            "count": 2
          },
          {
            "tokens": [
              "남자애가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그녀"
            ],
            "count": 2
          },
          {
            "tokens": [
              "기숙사"
            ],
            "count": 2
          },
          {
            "tokens": [
              "만나자고"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "nɛ̝iɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-냄새",
      "targetTokens": [
        "냄새"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나한테"
            ],
            "count": 2
          },
          {
            "tokens": [
              "삼겹살"
            ],
            "count": 2
          },
          {
            "tokens": [
              "정수리"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "나면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나긴"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나나"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "nɛ̝msʰɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-너무",
      "targetTokens": [
        "너무"
      ],
      "counts": {
        "phrase": 568
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내가"
            ],
            "count": 15
          },
          {
            "tokens": [
              "남자친구가"
            ],
            "count": 11
          },
          {
            "tokens": [
              "여자친구가"
            ],
            "count": 10
          }
        ],
        "right": [
          {
            "tokens": [
              "많이"
            ],
            "count": 33
          },
          {
            "tokens": [
              "많아"
            ],
            "count": 29
          },
          {
            "tokens": [
              "힘드네"
            ],
            "count": 14
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "nʌ̹mu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-노래",
      "targetTokens": [
        "노래"
      ],
      "counts": {
        "phrase": 26
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "들을"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가수의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "겁니까"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가사가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가사는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가사를"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "no̞ɾɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-노래방",
      "targetTokens": [
        "노래방"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "못해서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "친구들이랑"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "걸"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "no̞ɾɛ̝ba̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-노트북",
      "targetTokens": [
        "노트북"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사줘"
            ],
            "count": 2
          },
          {
            "tokens": [
              "백업"
            ],
            "count": 1
          },
          {
            "tokens": [
              "부팅"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "no̞tʰɯbuk̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-누구",
      "targetTokens": [
        "누구"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너"
            ],
            "count": 1
          },
          {
            "tokens": [
              "벌다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "살색"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "만나는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "소개"
            ],
            "count": 1
          },
          {
            "tokens": [
              "욕"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "nuɡu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-눈물",
      "targetTokens": [
        "눈물"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "갑자기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "걷고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "듣다가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "나"
            ],
            "count": 3
          },
          {
            "tokens": [
              "나서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나올거"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "nunmuɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-눈치",
      "targetTokens": [
        "눈치"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "좋아하는거"
            ],
            "count": 3
          },
          {
            "tokens": [
              "거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "것도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "못"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보면서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보임"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "nunt͡ɕʰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-느낌",
      "targetTokens": [
        "느낌"
      ],
      "counts": {
        "phrase": 34
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같은"
            ],
            "count": 3
          },
          {
            "tokens": [
              "없는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "엇갈리는"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "싫다"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "nɯk͈im"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-늦은",
      "targetTokens": [
        "늦은"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "전화하기엔"
            ],
            "count": 1
          },
          {
            "tokens": [
              "짝남한테"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "깨달음"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생일"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시간"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "nɯd͡ʑɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-다른",
      "targetTokens": [
        "다른"
      ],
      "counts": {
        "phrase": 139
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "또"
            ],
            "count": 8
          },
          {
            "tokens": [
              "사람이"
            ],
            "count": 5
          },
          {
            "tokens": [
              "말고"
            ],
            "count": 4
          }
        ],
        "right": [
          {
            "tokens": [
              "사람을"
            ],
            "count": 7
          },
          {
            "tokens": [
              "사람이"
            ],
            "count": 6
          },
          {
            "tokens": [
              "생각을"
            ],
            "count": 6
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ta̠ɾɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-다리",
      "targetTokens": [
        "다리"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "개꼴리네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뽀얗고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "의식하는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "떠는거"
            ],
            "count": 2
          },
          {
            "tokens": [
              "떨면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "떨기는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ta̠ɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-다시",
      "targetTokens": [
        "다시"
      ],
      "counts": {
        "phrase": 158
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "또"
            ],
            "count": 15
          },
          {
            "tokens": [
              "개월만에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "사랑한다면"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "만날"
            ],
            "count": 4
          },
          {
            "tokens": [
              "사랑이"
            ],
            "count": 3
          },
          {
            "tokens": [
              "한번"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ta̠ɕʰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-다음",
      "targetTokens": [
        "다음"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "물어보면서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "산"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "공채때는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "달에는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "바이럴"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ta̠ɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-다음과",
      "targetTokens": [
        "다음과"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "종류는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-다이어트",
      "targetTokens": [
        "다이어트"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "건강하게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고구마"
            ],
            "count": 1
          },
          {
            "tokens": [
              "급"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "하는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "해야지"
            ],
            "count": 2
          },
          {
            "tokens": [
              "성공하고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ta̠iʌ̹tʰɯ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-담배",
      "targetTokens": [
        "담배"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "아빠가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "길에서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "담배끊었었는데"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "피고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그만"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끊었으면"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ta̠mbɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-당시",
      "targetTokens": [
        "당시"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그런데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이지랄하는데"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "거래세금"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보수정권"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ta̠ŋɕʰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-당신",
      "targetTokens": [
        "당신"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "비와"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "새해부터는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그대로의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때문이에요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생각"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ta̠ŋɕʰin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-당연히",
      "targetTokens": [
        "당연히"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "기획사니까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "냄새"
            ],
            "count": 1
          },
          {
            "tokens": [
              "비싼차"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가능하죠"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그럴"
            ],
            "count": 1
          },
          {
            "tokens": [
              "반응"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ta̠ŋjʌ̹nʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-당장",
      "targetTokens": [
        "당장"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "지금"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "거울"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내일"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만나"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ta̠ŋd͡ʑa̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대가리",
      "targetTokens": [
        "대가리"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "먹어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "명나라에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "살짝"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "깨져도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나사"
            ],
            "count": 1
          },
          {
            "tokens": [
              "달린"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɛ̝ɡa̠ɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대기업",
      "targetTokens": [
        "대기업"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "글로벌"
            ],
            "count": 1
          },
          {
            "tokens": [
              "좌는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "지금"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "공기업"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다니고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아니어도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɛ̝ɡiʌ̹p̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대놓고",
      "targetTokens": [
        "대놓고"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사이여서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "에서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "저"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "괴물"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말했으면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "무시당함"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɛ̝no̞kʰo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대로",
      "targetTokens": [
        "대로"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가는"
            ],
            "count": 3
          },
          {
            "tokens": [
              "먹은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "싶은"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "하세요"
            ],
            "count": 4
          },
          {
            "tokens": [
              "해보세요"
            ],
            "count": 3
          },
          {
            "tokens": [
              "되지"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɛ̝ɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대부분",
      "targetTokens": [
        "대부분"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "결국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "노가다꾼들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "목수들"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가난한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "구리와"
            ],
            "count": 1
          },
          {
            "tokens": [
              "독신"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɛ̝bubun"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대앵",
      "targetTokens": [
        "대앵"
      ],
      "counts": {
        "phrase": 2
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "대앵"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "대앵"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [
        {
          "heardTokens": [
            "대애앵"
          ],
          "count": 1,
          "sourceId": "ugtphon-ko"
        }
      ],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대출",
      "targetTokens": [
        "대출"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "은행"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "갚다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받을까봐"
            ],
            "count": 1
          },
          {
            "tokens": [
              "언제"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɛ̝t͡ɕʰuɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대충",
      "targetTokens": [
        "대충"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "걍"
            ],
            "count": 1
          },
          {
            "tokens": [
              "거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "유튜브"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그런거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "박으면서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사기진작"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɛ̝t͡ɕʰuŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대통령",
      "targetTokens": [
        "대통령"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다져서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이재명이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "입니다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "됐음"
            ],
            "count": 1
          },
          {
            "tokens": [
              "의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "잘하신다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɛ̝tʰo̞ŋɲjʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대학",
      "targetTokens": [
        "대학"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "좋은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "이렇게"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "나온"
            ],
            "count": 3
          },
          {
            "tokens": [
              "가면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɛ̝ɦa̠k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대한",
      "targetTokens": [
        "대한"
      ],
      "counts": {
        "phrase": 32
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람에"
            ],
            "count": 10
          },
          {
            "tokens": [
              "관심사에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그분에"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "예의가"
            ],
            "count": 4
          },
          {
            "tokens": [
              "고민"
            ],
            "count": 2
          },
          {
            "tokens": [
              "두려움을"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɛ̝ɦa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-대한민국",
      "targetTokens": [
        "대한민국"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나라"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아버지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "멸망"
            ],
            "count": 1
          },
          {
            "tokens": [
              "영웅"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이라니"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈtɛ̝ːɦa̠nminɡuk̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-더욱",
      "targetTokens": [
        "더욱"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다치지않아서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "동남아불교"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미련은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그걸"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그리운"
            ],
            "count": 1
          },
          {
            "tokens": [
              "단단해지는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tʌ̹uk̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-덜덜",
      "targetTokens": [
        "덜덜"
      ],
      "counts": {
        "phrase": 17
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "갈아넣다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고로시"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다리가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "떨려"
            ],
            "count": 1
          },
          {
            "tokens": [
              "살"
            ],
            "count": 1
          },
          {
            "tokens": [
              "힘내서"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tʌ̹ɭdʌ̹ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-데이트",
      "targetTokens": [
        "데이트"
      ],
      "counts": {
        "phrase": 36
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "실내"
            ],
            "count": 2
          },
          {
            "tokens": [
              "저녁"
            ],
            "count": 2
          },
          {
            "tokens": [
              "근교"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "장소"
            ],
            "count": 3
          },
          {
            "tokens": [
              "비용은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "시간을"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "te̞itʰɯ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-도대체",
      "targetTokens": [
        "도대체"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "부산"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "연애는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "무슨"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시발"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어떤"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "to̞dɛ̝t͡ɕʰe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-도서관",
      "targetTokens": [
        "도서관"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "축제"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다녀오세요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "to̞sʰʌ̹ɡwa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-도시락",
      "targetTokens": [
        "도시락"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "점심"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "싸가지고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "싸는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "싸서"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "to̞ɕʰiɾa̠k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-동거",
      "targetTokens": [
        "동거"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "년"
            ],
            "count": 2
          },
          {
            "tokens": [
              "남자친구와"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "돈"
            ],
            "count": 1
          },
          {
            "tokens": [
              "중인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "하다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "to̞ŋɡʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-동네",
      "targetTokens": [
        "동네"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "굳다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "낙후된"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "딸배들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "맞음"
            ],
            "count": 1
          },
          {
            "tokens": [
              "빵집들"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "to̞ŋne̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-동물",
      "targetTokens": [
        "동물"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "난"
            ],
            "count": 1
          },
          {
            "tokens": [
              "무슨"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 3
          },
          {
            "tokens": [
              "못키울거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "왕국"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "to̞ŋmuɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-동안",
      "targetTokens": [
        "동안"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "기다리는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "년"
            ],
            "count": 1
          },
          {
            "tokens": [
              "달"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "고생했어요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "썼습니다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "to̞ŋa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-되다",
      "targetTokens": [
        "되다"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "안"
            ],
            "count": 2
          },
          {
            "tokens": [
              "말"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "거다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "경상도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "막"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tø̞da̠",
          "twe̞da̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-드디어",
      "targetTokens": [
        "드디어"
      ],
      "counts": {
        "phrase": 25
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "크크크"
            ],
            "count": 9
          },
          {
            "tokens": [
              "여친이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "인연"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가노"
            ],
            "count": 10
          },
          {
            "tokens": [
              "결혼하는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "권태기가"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɯdiʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-드라마",
      "targetTokens": [
        "드라마"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나중에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나혼자"
            ],
            "count": 1
          },
          {
            "tokens": [
              "밀린"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "끝났어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보고싶다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tɯɾa̠ma̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-따라",
      "targetTokens": [
        "따라"
      ],
      "counts": {
        "phrase": 32
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람에"
            ],
            "count": 4
          },
          {
            "tokens": [
              "상황에"
            ],
            "count": 3
          },
          {
            "tokens": [
              "오늘"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "다르겠죠"
            ],
            "count": 4
          },
          {
            "tokens": [
              "다를"
            ],
            "count": 3
          },
          {
            "tokens": [
              "다르겠지요"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-따로",
      "targetTokens": [
        "따로"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가끔"
            ],
            "count": 2
          },
          {
            "tokens": [
              "머리가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "개인적으로"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "놀죠"
            ],
            "count": 2
          },
          {
            "tokens": [
              "신경쓰이는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "놀"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͈a̠ɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-때에는",
      "targetTokens": [
        "때에는"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "아니하였을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "본회의는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-라고",
      "targetTokens": [
        "라고"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그런거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말아줄래"
            ],
            "count": 1
          },
          {
            "tokens": [
              "믿어요"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "던져주는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말하면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "본다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɾa̠ɡo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-라는",
      "targetTokens": [
        "라는"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "기자"
            ],
            "count": 1
          },
          {
            "tokens": [
              "니가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "반중롤깨"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "놈"
            ],
            "count": 1
          },
          {
            "tokens": [
              "듣고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɾa̠nɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-라면",
      "targetTokens": [
        "라면"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "오늘"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시간에"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "먹고"
            ],
            "count": 4
          },
          {
            "tokens": [
              "맛있게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "먹어야겠다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɾa̠mjʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-러시아",
      "targetTokens": [
        "러시아"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "결혼은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그런가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "기사"
            ],
            "count": 1
          },
          {
            "tokens": [
              "배타고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안나"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɾʌ̹ɕʰia̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-마냥",
      "targetTokens": [
        "마냥"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "관광상품"
            ],
            "count": 1
          },
          {
            "tokens": [
              "맡겨놓은거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사랑하면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "달라고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "돌아댕기면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "좋은"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠ɲja̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-마다",
      "targetTokens": [
        "마다"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람"
            ],
            "count": 5
          }
        ],
        "right": [
          {
            "tokens": [
              "다르겠지만"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다르겠지요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다르지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠da̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-마무리",
      "targetTokens": [
        "마무리"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "엊그제"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이렇게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이별의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "어떻게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "잘하세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "해야"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠muɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-마스크",
      "targetTokens": [
        "마스크"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나가면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이쁜"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "쓰고"
            ],
            "count": 3
          },
          {
            "tokens": [
              "사드리고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "쓰세요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠sʰɯkxɯ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-마음",
      "targetTokens": [
        "마음"
      ],
      "counts": {
        "phrase": 75
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내"
            ],
            "count": 6
          },
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 3
          },
          {
            "tokens": [
              "나한테"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "고생"
            ],
            "count": 4
          },
          {
            "tokens": [
              "정리가"
            ],
            "count": 4
          },
          {
            "tokens": [
              "가는"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠ɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-마음대로",
      "targetTokens": [
        "마음대로"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내"
            ],
            "count": 2
          },
          {
            "tokens": [
              "걸"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마음은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "되지"
            ],
            "count": 3
          },
          {
            "tokens": [
              "꿈을"
            ],
            "count": 2
          },
          {
            "tokens": [
              "골라보세요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠ɯmdɛ̝ɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-마지막",
      "targetTokens": [
        "마지막"
      ],
      "counts": {
        "phrase": 26
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "오늘"
            ],
            "count": 4
          },
          {
            "tokens": [
              "내일"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마음에"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "문자"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그녀를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "데이트"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠d͡ʑima̠k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-마침표",
      "targetTokens": [
        "마침표"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "개월만에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "단어마다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "정말"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "찍는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "찍어야"
            ],
            "count": 1
          },
          {
            "tokens": [
              "찍었습니다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠t͡ɕʰimpʰjo"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-만날",
      "targetTokens": [
        "만날"
      ],
      "counts": {
        "phrase": 46
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람"
            ],
            "count": 14
          },
          {
            "tokens": [
              "다시"
            ],
            "count": 4
          },
          {
            "tokens": [
              "오래"
            ],
            "count": 4
          }
        ],
        "right": [
          {
            "tokens": [
              "수"
            ],
            "count": 27
          },
          {
            "tokens": [
              "거예요"
            ],
            "count": 3
          },
          {
            "tokens": [
              "일만"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠nna̠ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-만남",
      "targetTokens": [
        "만남"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "년여의"
            ],
            "count": 2
          },
          {
            "tokens": [
              "년의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "반의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "끝에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이어가길"
            ],
            "count": 1
          },
          {
            "tokens": [
              "추천합니다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠nna̠m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-만원",
      "targetTokens": [
        "만원"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "용돈"
            ],
            "count": 1
          },
          {
            "tokens": [
              "월소득"
            ],
            "count": 1
          },
          {
            "tokens": [
              "한달"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "내고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내라고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이라는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠nwʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-만큼",
      "targetTokens": [
        "만큼"
      ],
      "counts": {
        "phrase": 54
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "시간"
            ],
            "count": 5
          },
          {
            "tokens": [
              "것"
            ],
            "count": 3
          },
          {
            "tokens": [
              "사랑한"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "아픔도"
            ],
            "count": 3
          },
          {
            "tokens": [
              "더"
            ],
            "count": 2
          },
          {
            "tokens": [
              "행복해지세요"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠nkxɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-만화",
      "targetTokens": [
        "만화"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같은데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개씹명작"
            ],
            "count": 1
          },
          {
            "tokens": [
              "새끼"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "글쓴이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "씹덕"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없었음"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠nβwa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-많다",
      "targetTokens": [
        "많다"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "게"
            ],
            "count": 2
          },
          {
            "tokens": [
              "사람이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "경우"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "고집"
            ],
            "count": 1
          },
          {
            "tokens": [
              "매출"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈma̠ːntʰa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-많은",
      "targetTokens": [
        "많은"
      ],
      "counts": {
        "phrase": 48
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 7
          },
          {
            "tokens": [
              "수"
            ],
            "count": 2
          },
          {
            "tokens": [
              "기분전환에"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "걸"
            ],
            "count": 5
          },
          {
            "tokens": [
              "생각이"
            ],
            "count": 4
          },
          {
            "tokens": [
              "거"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠nɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-많음",
      "targetTokens": [
        "많음"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "경우"
            ],
            "count": 1
          },
          {
            "tokens": [
              "경우가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "리얼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "자기자식이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠nɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-많이",
      "targetTokens": [
        "많이"
      ],
      "counts": {
        "phrase": 285
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 33
          },
          {
            "tokens": [
              "더"
            ],
            "count": 20
          },
          {
            "tokens": [
              "아직"
            ],
            "count": 7
          }
        ],
        "right": [
          {
            "tokens": [
              "해"
            ],
            "count": 4
          },
          {
            "tokens": [
              "힘드네"
            ],
            "count": 4
          },
          {
            "tokens": [
              "힘들겠어요"
            ],
            "count": 4
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈma̠ːni"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-말씀",
      "targetTokens": [
        "말씀"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "엄마"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이승만대통령님"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "해보세요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "꼭"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠ɭs͈ɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-맛있다",
      "targetTokens": [
        "맛있다"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "꽃게탕"
            ],
            "count": 1
          },
          {
            "tokens": [
              "망고빙수"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "원조국"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠dit̚t͈a̠",
          "ma̠ɕʰit̚t͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-맛집",
      "targetTokens": [
        "맛집"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "난"
            ],
            "count": 1
          },
          {
            "tokens": [
              "친구들이랑"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "다녀왔어"
            ],
            "count": 2
          },
          {
            "tokens": [
              "투어도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ma̠t̚t͡ɕ͈ip̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-매번",
      "targetTokens": [
        "매번"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "글쓸때마다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "반복된다고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "왜"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mɛ̝bʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-매일",
      "targetTokens": [
        "매일"
      ],
      "counts": {
        "phrase": 29
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그래도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기억하면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "아침"
            ],
            "count": 5
          },
          {
            "tokens": [
              "볼"
            ],
            "count": 3
          },
          {
            "tokens": [
              "술"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mɛ̝iɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-매주",
      "targetTokens": [
        "매주"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "무슨"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "수요일"
            ],
            "count": 2
          },
          {
            "tokens": [
              "월요일"
            ],
            "count": 2
          },
          {
            "tokens": [
              "화요일"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mɛ̝d͡ʑu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-맥주",
      "targetTokens": [
        "맥주"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "한강에서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "한"
            ],
            "count": 4
          },
          {
            "tokens": [
              "마셔야지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마시고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mɛ̝k̚t͡ɕ͈u"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-머리",
      "targetTokens": [
        "머리"
      ],
      "counts": {
        "phrase": 35
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내"
            ],
            "count": 2
          },
          {
            "tokens": [
              "개돌았네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "긴"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "아파"
            ],
            "count": 3
          },
          {
            "tokens": [
              "어떻게"
            ],
            "count": 2
          },
          {
            "tokens": [
              "좀"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mʌ̹ɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-먼저",
      "targetTokens": [
        "먼저"
      ],
      "counts": {
        "phrase": 90
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나한테"
            ],
            "count": 3
          },
          {
            "tokens": [
              "여자가"
            ],
            "count": 3
          },
          {
            "tokens": [
              "제가"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "연락해도"
            ],
            "count": 4
          },
          {
            "tokens": [
              "연락해보세요"
            ],
            "count": 4
          },
          {
            "tokens": [
              "고백하는"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mʌ̹nd͡ʑʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-먼지",
      "targetTokens": [
        "먼지"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "했더니"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "때문에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "싫다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "쌓였어"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mʌ̹nd͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-멀리",
      "targetTokens": [
        "멀리"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남자친구랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람하고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "좀"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가리고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가버리면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "떨어져"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mʌ̹ɭʎi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-멋있다",
      "targetTokens": [
        "멋있다"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "건축가들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "솔직히"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "공간"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mʌ̹dit̚t͈a̠",
          "mʌ̹ɕʰit̚t͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-멋진",
      "targetTokens": [
        "멋진"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "겁나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "리얼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이보다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사람"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나이테죠"
            ],
            "count": 1
          },
          {
            "tokens": [
              "데"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mʌ̹t̚t͡ɕ͈in"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-메뉴",
      "targetTokens": [
        "메뉴"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "저녁"
            ],
            "count": 3
          },
          {
            "tokens": [
              "점심"
            ],
            "count": 2
          },
          {
            "tokens": [
              "추천"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좀"
            ],
            "count": 2
          },
          {
            "tokens": [
              "고르는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뭐"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "me̞ɲju"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-며칠",
      "targetTokens": [
        "며칠"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "보통"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사귄지는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "괜찮아졌다가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안됐었지만"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mjʌ̹t͡ɕʰiɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-면접",
      "targetTokens": [
        "면접"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "알바"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "간다"
            ],
            "count": 2
          },
          {
            "tokens": [
              "잘"
            ],
            "count": 2
          },
          {
            "tokens": [
              "준비"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mjʌ̹nd͡ʑʌ̹p̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-명절",
      "targetTokens": [
        "명절"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "핫한"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "선물"
            ],
            "count": 2
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "스트레스"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mjʌ̹ŋd͡ʑʌ̹ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-모두",
      "targetTokens": [
        "모두"
      ],
      "counts": {
        "phrase": 22
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람은"
            ],
            "count": 3
          },
          {
            "tokens": [
              "가족이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "단점이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "잊고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "갑작스럽죠"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그럴"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mo̞du"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-모든",
      "targetTokens": [
        "모든"
      ],
      "counts": {
        "phrase": 26
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "건냈던"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그분과의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "못한"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "것을"
            ],
            "count": 2
          },
          {
            "tokens": [
              "이별에는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "일이"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mo̞dɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-모습",
      "targetTokens": [
        "모습"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "자꾸"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mo̞sʰɯp̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-목소리",
      "targetTokens": [
        "목소리"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "감미로운"
            ],
            "count": 1
          },
          {
            "tokens": [
              "실제로도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "썸남"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "듣고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "듣고싶어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "좋아"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mo̞ks͈o̞ɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-몰래",
      "targetTokens": [
        "몰래"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "만큼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "씨씨인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아니"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "동거하고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만나고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만나보세요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mo̞ɭɭɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-몸매",
      "targetTokens": [
        "몸매"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "섹시한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "와꾸"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이분"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "갖고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mo̞mmɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-무서운",
      "targetTokens": [
        "무서운"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "더우니까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "옛날"
            ],
            "count": 1
          },
          {
            "tokens": [
              "익숙함이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "이야기"
            ],
            "count": 2
          },
          {
            "tokens": [
              "감정기복"
            ],
            "count": 1
          },
          {
            "tokens": [
              "것"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "musʰʌ̹un"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-무슨",
      "targetTokens": [
        "무슨"
      ],
      "counts": {
        "phrase": 71
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "지금"
            ],
            "count": 3
          },
          {
            "tokens": [
              "애랑"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "말을"
            ],
            "count": 5
          },
          {
            "tokens": [
              "생각일까"
            ],
            "count": 3
          },
          {
            "tokens": [
              "고민인지"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "musʰɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-무작정",
      "targetTokens": [
        "무작정"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그냥"
            ],
            "count": 1
          },
          {
            "tokens": [
              "술기운을빌려"
            ],
            "count": 1
          },
          {
            "tokens": [
              "오늘"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그녀"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보러가는중입니다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "찾아가는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mud͡ʑa̠k̚t͡ɕ͈ʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-무조건",
      "targetTokens": [
        "무조건"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "걸려야함"
            ],
            "count": 1
          },
          {
            "tokens": [
              "골인하는게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "관심"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "결혼해야하는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "금수저지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나한테"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mud͡ʑo̞ɡʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-문득",
      "targetTokens": [
        "문득"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "바라보다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "새벽에"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "생각나고"
            ],
            "count": 3
          },
          {
            "tokens": [
              "그"
            ],
            "count": 1
          },
          {
            "tokens": [
              "니"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mundɯk̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-문자",
      "targetTokens": [
        "문자"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "마지막"
            ],
            "count": 2
          },
          {
            "tokens": [
              "못참고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받았던"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "왔어"
            ],
            "count": 3
          },
          {
            "tokens": [
              "보냈네"
            ],
            "count": 2
          },
          {
            "tokens": [
              "다시"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "munt͡ɕ͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-문제",
      "targetTokens": [
        "문제"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "젤"
            ],
            "count": 2
          },
          {
            "tokens": [
              "남녀"
            ],
            "count": 1
          },
          {
            "tokens": [
              "데이트도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "건"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기성세대"
            ],
            "count": 1
          },
          {
            "tokens": [
              "따질게"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mund͡ʑe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-뭐고",
      "targetTokens": [
        "뭐고"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "엑스는"
            ],
            "count": 11
          },
          {
            "tokens": [
              "오오오가오메스는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "집들이고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "템퍼링은"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [
        {
          "heardTokens": [
            "뭐고오"
          ],
          "count": 1,
          "sourceId": "ugtphon-ko"
        }
      ],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-미국",
      "targetTokens": [
        "미국"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "게이야"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그라제"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내가알기로"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "고딩처럼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나라"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "miɡuk̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-미련",
      "targetTokens": [
        "미련"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "붙잡는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "썸녀한테"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "갖지"
            ],
            "count": 2
          },
          {
            "tokens": [
              "없이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "남아"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "miɾjʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-미리",
      "targetTokens": [
        "미리"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "김칫국물은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사회를"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "걱정할"
            ],
            "count": 2
          },
          {
            "tokens": [
              "양해를"
            ],
            "count": 2
          },
          {
            "tokens": [
              "걱정하지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "miɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-민족",
      "targetTokens": [
        "민족"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "순수"
            ],
            "count": 1
          },
          {
            "tokens": [
              "예의바른"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "끼리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미래"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아니냐"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "mind͡ʑo̞k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-바다",
      "targetTokens": [
        "바다"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "놀이동산"
            ],
            "count": 1
          },
          {
            "tokens": [
              "트인"
            ],
            "count": 1
          },
          {
            "tokens": [
              "폐수"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "보러"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가자고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끌다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pa̠da̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-바람",
      "targetTokens": [
        "바람"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "것도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "깨어나길"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시원한"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "분다"
            ],
            "count": 2
          },
          {
            "tokens": [
              "쐬고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "강제이별"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pa̠ɾa̠m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-바로",
      "targetTokens": [
        "바로"
      ],
      "counts": {
        "phrase": 24
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "누우면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "걍"
            ],
            "count": 1
          },
          {
            "tokens": [
              "건든다니"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "자"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가보세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "느껴지죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pa̠ɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-바지",
      "targetTokens": [
        "바지"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "긴팔티"
            ],
            "count": 1
          },
          {
            "tokens": [
              "쇼핑몰에서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "인터넷에서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "샀는데"
            ],
            "count": 2
          },
          {
            "tokens": [
              "머리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뭐"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pa̠d͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-반지",
      "targetTokens": [
        "반지"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "커플"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "받았어"
            ],
            "count": 2
          },
          {
            "tokens": [
              "호수"
            ],
            "count": 2
          },
          {
            "tokens": [
              "많이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pa̠nd͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-받다",
      "targetTokens": [
        "받다"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "고통"
            ],
            "count": 1
          },
          {
            "tokens": [
              "봉급"
            ],
            "count": 1
          },
          {
            "tokens": [
              "억"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "돈"
            ],
            "count": 1
          },
          {
            "tokens": [
              "상상하다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "용돈"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pa̠t̚t͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-발목",
      "targetTokens": [
        "발목"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "넘어져서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "삔"
            ],
            "count": 2
          },
          {
            "tokens": [
              "다쳤어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "삐끗했어"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pa̠ɭmo̞k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-발표",
      "targetTokens": [
        "발표"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내일"
            ],
            "count": 2
          },
          {
            "tokens": [
              "조별"
            ],
            "count": 2
          },
          {
            "tokens": [
              "결과"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "기다리고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "하기"
            ],
            "count": 2
          },
          {
            "tokens": [
              "왜"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pa̠ɭpʰjo"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-밤새",
      "targetTokens": [
        "밤새"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "얇은데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "자리서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그리워서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "술마셨나봐"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pa̠msʰɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-방법",
      "targetTokens": [
        "방법"
      ],
      "counts": {
        "phrase": 63
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "하는"
            ],
            "count": 8
          },
          {
            "tokens": [
              "있는"
            ],
            "count": 5
          },
          {
            "tokens": [
              "거는"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "좀"
            ],
            "count": 12
          },
          {
            "tokens": [
              "없나"
            ],
            "count": 3
          },
          {
            "tokens": [
              "있어"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pa̠ŋbʌ̹p̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-배터리",
      "targetTokens": [
        "배터리"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거른게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보스턴"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보조"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "간당간당"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나감"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시간이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pɛ̝tʰʌ̹ɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-버스",
      "targetTokens": [
        "버스"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "번"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "정류장에서"
            ],
            "count": 2
          },
          {
            "tokens": [
              "기다릴"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끊겼다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʌ̹sʰɯ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-번호",
      "targetTokens": [
        "번호"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같은거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고딩"
            ],
            "count": 1
          },
          {
            "tokens": [
              "길에서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "달라고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "따고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "따였어"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʌ̹nβo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-벌써",
      "targetTokens": [
        "벌써"
      ],
      "counts": {
        "phrase": 30
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "헤어진지"
            ],
            "count": 2
          },
          {
            "tokens": [
              "걱정"
            ],
            "count": 1
          },
          {
            "tokens": [
              "결혼식장"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "한달이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가족"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개강이라니"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʌ̹ɭs͈ʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-법이나",
      "targetTokens": [
        "법이나"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "자치법규에"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-벚꽃",
      "targetTokens": [
        "벚꽃"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "썸남이랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "여자애한테"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "놀이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "계절이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보러"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʌ̹t̚k͈o̞t̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-변화",
      "targetTokens": [
        "변화"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "분비물"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생각의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "심경의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가능성을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "있나봅니다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "체취"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pjʌ̹nβwa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-별거",
      "targetTokens": [
        "별거"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "화장"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "아니라고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아닌거에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아닌데"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pjʌ̹ɭɡʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-별로",
      "targetTokens": [
        "별로"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남친을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아닌데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "여친을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "안좋아하는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "기분은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "달라진"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pjʌ̹ɭɭo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-병신",
      "targetTokens": [
        "병신"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "감소"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고민"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그냥"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같냐"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그냥"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미개한"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pjʌ̹ŋɕʰin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-병원",
      "targetTokens": [
        "병원"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "건데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "꼭"
            ],
            "count": 1
          },
          {
            "tokens": [
              "후"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가보세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pjʌ̹ŋwʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-보고",
      "targetTokens": [
        "보고"
      ],
      "counts": {
        "phrase": 87
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 6
          },
          {
            "tokens": [
              "잘"
            ],
            "count": 4
          },
          {
            "tokens": [
              "사진"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "싶어"
            ],
            "count": 15
          },
          {
            "tokens": [
              "싶다"
            ],
            "count": 9
          },
          {
            "tokens": [
              "싶은"
            ],
            "count": 4
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "po̞ɡo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-보다",
      "targetTokens": [
        "보다"
      ],
      "counts": {
        "phrase": 29
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람들"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가만"
            ],
            "count": 1
          },
          {
            "tokens": [
              "걸그룹"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "더"
            ],
            "count": 3
          },
          {
            "tokens": [
              "훨씬"
            ],
            "count": 2
          },
          {
            "tokens": [
              "거의"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "po̞da̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-보지",
      "targetTokens": [
        "보지"
      ],
      "counts": {
        "phrase": 21
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "뭐"
            ],
            "count": 2
          },
          {
            "tokens": [
              "이제"
            ],
            "count": 2
          },
          {
            "tokens": [
              "것은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "마세요"
            ],
            "count": 7
          },
          {
            "tokens": [
              "마요"
            ],
            "count": 3
          },
          {
            "tokens": [
              "않는"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "po̞d͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-보통",
      "targetTokens": [
        "보통"
      ],
      "counts": {
        "phrase": 22
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "갖자하면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "결혼하는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그래서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "어떻게"
            ],
            "count": 2
          },
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그렇죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "po̞tʰo̞ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-본회의는",
      "targetTokens": [
        "본회의는"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "때에는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다른"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-부담",
      "targetTokens": [
        "부담"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사이인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "서로에게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "않고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "돼"
            ],
            "count": 3
          },
          {
            "tokens": [
              "없는"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "puda̠m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-부디",
      "targetTokens": [
        "부디"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "더"
            ],
            "count": 1
          },
          {
            "tokens": [
              "돌아오길"
            ],
            "count": 1
          },
          {
            "tokens": [
              "돌아와"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pudi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-부모님",
      "targetTokens": [
        "부모님"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "금수저"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자친구"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "선물"
            ],
            "count": 2
          },
          {
            "tokens": [
              "선물은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "내"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pumo̞nim"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-부분",
      "targetTokens": [
        "부분"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "노출"
            ],
            "count": 1
          },
          {
            "tokens": [
              "되는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "먹는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같아요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "덮다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "등"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pubun"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-부터",
      "targetTokens": [
        "부터"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "날"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다닐때"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "갈아야"
            ],
            "count": 1
          },
          {
            "tokens": [
              "모아둔"
            ],
            "count": 1
          },
          {
            "tokens": [
              "빡대가리"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "putʰʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-분위기",
      "targetTokens": [
        "분위기"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "것도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미묘한"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "있는"
            ],
            "count": 3
          },
          {
            "tokens": [
              "좋았는데"
            ],
            "count": 3
          },
          {
            "tokens": [
              "좋은"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "punɥiɡi",
          "punyɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-빨리",
      "targetTokens": [
        "빨리"
      ],
      "counts": {
        "phrase": 25
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 5
          },
          {
            "tokens": [
              "거면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "건강"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "끝났으면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가네요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "p͈a̠ɭʎi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-빼액",
      "targetTokens": [
        "빼액"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "낫다구"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사랑하자구욧"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안된다구욧"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "실랑이하니까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "크크크크"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [
        {
          "heardTokens": [
            "빼애액"
          ],
          "count": 1,
          "sourceId": "ugtphon-ko"
        }
      ],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-빼액실상",
      "targetTokens": [
        "빼액실상"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "시발"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "시즌"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [
        {
          "heardTokens": [
            "빼애액실상"
          ],
          "count": 1,
          "sourceId": "ugtphon-ko"
        }
      ],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-사고",
      "targetTokens": [
        "사고"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "집"
            ],
            "count": 2
          },
          {
            "tokens": [
              "기계"
            ],
            "count": 1
          },
          {
            "tokens": [
              "꽃"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "싶어"
            ],
            "count": 7
          },
          {
            "tokens": [
              "싶다"
            ],
            "count": 4
          },
          {
            "tokens": [
              "비리"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ɡo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-사람",
      "targetTokens": [
        "사람"
      ],
      "counts": {
        "phrase": 301
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 35
          },
          {
            "tokens": [
              "좋은"
            ],
            "count": 25
          },
          {
            "tokens": [
              "그"
            ],
            "count": 11
          }
        ],
        "right": [
          {
            "tokens": [
              "만날"
            ],
            "count": 14
          },
          {
            "tokens": [
              "어떻게"
            ],
            "count": 9
          },
          {
            "tokens": [
              "만나세요"
            ],
            "count": 8
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈsʰa̠ːɾa̠m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-사람은",
      "targetTokens": [
        "사람은"
      ],
      "counts": {
        "phrase": 70
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그"
            ],
            "count": 8
          },
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 4
          },
          {
            "tokens": [
              "하는"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "없을"
            ],
            "count": 4
          },
          {
            "tokens": [
              "모두"
            ],
            "count": 3
          },
          {
            "tokens": [
              "없어요"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-164",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-사랑",
      "targetTokens": [
        "사랑"
      ],
      "counts": {
        "phrase": 76
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "다시"
            ],
            "count": 2
          },
          {
            "tokens": [
              "당신은"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "하고"
            ],
            "count": 5
          },
          {
            "tokens": [
              "앞에"
            ],
            "count": 4
          },
          {
            "tokens": [
              "때문에"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ɾa̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-사랑해",
      "targetTokens": [
        "사랑해"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "더"
            ],
            "count": 1
          },
          {
            "tokens": [
              "동성을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "보고싶어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "주세요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ɾa̠ŋɦɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-사실",
      "targetTokens": [
        "사실"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그런데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "였다는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "잊는다는건"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "관계"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그분에게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미오도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ɕʰiɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-사유",
      "targetTokens": [
        "사유"
      ],
      "counts": {
        "phrase": 2
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "징계의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "통보하먼"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "설명하다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ju"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-사이",
      "targetTokens": [
        "사이"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "끝나버린"
            ],
            "count": 1
          },
          {
            "tokens": [
              "연인"
            ],
            "count": 1
          },
          {
            "tokens": [
              "우정"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "아닐까요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "여부인"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠i"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-사진",
      "targetTokens": [
        "사진"
      ],
      "counts": {
        "phrase": 35
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내"
            ],
            "count": 3
          },
          {
            "tokens": [
              "졸업"
            ],
            "count": 2
          },
          {
            "tokens": [
              "남자친구가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "보고"
            ],
            "count": 3
          },
          {
            "tokens": [
              "없어"
            ],
            "count": 2
          },
          {
            "tokens": [
              "잘"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠d͡ʑin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-살기",
      "targetTokens": [
        "살기"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "과거보다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대전"
            ],
            "count": 1
          },
          {
            "tokens": [
              "먹고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "굉장히"
            ],
            "count": 1
          },
          {
            "tokens": [
              "더"
            ],
            "count": 1
          },
          {
            "tokens": [
              "싫다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ɭɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-살이",
      "targetTokens": [
        "살이"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "누구는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "남자친구가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "새"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "너무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "안"
            ],
            "count": 2
          },
          {
            "tokens": [
              "넘었는데"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-살짝",
      "targetTokens": [
        "살짝"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "머리를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "부담된다고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "빠지고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "감정을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내려보는것도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대가리"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ɭt͡ɕ͈a̠k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-삼겹살",
      "targetTokens": [
        "삼겹살"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "구워"
            ],
            "count": 2
          },
          {
            "tokens": [
              "냄새"
            ],
            "count": 2
          },
          {
            "tokens": [
              "구워야지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠mɡjʌ̹ps͈a̠ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-삼촌",
      "targetTokens": [
        "삼촌"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "으엥"
            ],
            "count": 8
          },
          {
            "tokens": [
              "으에에에에엥"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "나"
            ],
            "count": 9
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠mt͡ɕʰo̞n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-상관",
      "targetTokens": [
        "상관"
      ],
      "counts": {
        "phrase": 22
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "아무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "건"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "없어요"
            ],
            "count": 10
          },
          {
            "tokens": [
              "없는"
            ],
            "count": 3
          },
          {
            "tokens": [
              "없다"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ŋɡwa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-상대",
      "targetTokens": [
        "상대"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가자는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "쟤"
            ],
            "count": 1
          },
          {
            "tokens": [
              "짝사랑"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다치지않아서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "별로네요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생각에"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ŋdɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-상처",
      "targetTokens": [
        "상처"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "돌아섰던"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아픈"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이별의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "남기다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때문에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ŋt͡ɕʰʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-상황",
      "targetTokens": [
        "상황"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "없는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "이런"
            ],
            "count": 2
          },
          {
            "tokens": [
              "개같은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "어떻게"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같아요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "싸한"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰa̠ŋβwa̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-새끼",
      "targetTokens": [
        "새끼"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "개좆본"
            ],
            "count": 1
          },
          {
            "tokens": [
              "경상도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "금손이네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "느그들"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɛ̝k͈i"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-새로",
      "targetTokens": [
        "새로"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "걸까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다시"
            ],
            "count": 1
          },
          {
            "tokens": [
              "면도기"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사귀다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사야돼"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɛ̝ɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-새로운",
      "targetTokens": [
        "새로운"
      ],
      "counts": {
        "phrase": 62
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "누군가와"
            ],
            "count": 1
          },
          {
            "tokens": [
              "달만에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "달째에"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "남자가"
            ],
            "count": 3
          },
          {
            "tokens": [
              "사랑을"
            ],
            "count": 3
          },
          {
            "tokens": [
              "마음으로"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɛ̝ɾo̞un"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-새벽",
      "targetTokens": [
        "새벽"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "오늘"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "감성"
            ],
            "count": 1
          },
          {
            "tokens": [
              "헤어졌습니다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɛ̝bjʌ̹k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-생각",
      "targetTokens": [
        "생각"
      ],
      "counts": {
        "phrase": 47
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "아무"
            ],
            "count": 4
          },
          {
            "tokens": [
              "나쁜"
            ],
            "count": 2
          },
          {
            "tokens": [
              "내"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "안나"
            ],
            "count": 4
          },
          {
            "tokens": [
              "없이"
            ],
            "count": 4
          },
          {
            "tokens": [
              "하다"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɛ̝ŋɡa̠k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-생일",
      "targetTokens": [
        "생일"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그녀"
            ],
            "count": 1
          },
          {
            "tokens": [
              "늦은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "썸남"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "때"
            ],
            "count": 1
          },
          {
            "tokens": [
              "선물"
            ],
            "count": 1
          },
          {
            "tokens": [
              "선물이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɛ̝ŋiɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-서로",
      "targetTokens": [
        "서로"
      ],
      "counts": {
        "phrase": 45
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "아니라"
            ],
            "count": 2
          },
          {
            "tokens": [
              "갖고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 8
          },
          {
            "tokens": [
              "다른"
            ],
            "count": 2
          },
          {
            "tokens": [
              "더"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰʌ̹ɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-서울",
      "targetTokens": [
        "서울"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "똥"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받는다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "서울도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "근교"
            ],
            "count": 1
          },
          {
            "tokens": [
              "근교에서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나름이다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰʌ̹uɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-선물",
      "targetTokens": [
        "선물"
      ],
      "counts": {
        "phrase": 60
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "꽃다발"
            ],
            "count": 3
          },
          {
            "tokens": [
              "기프트콘으로"
            ],
            "count": 2
          },
          {
            "tokens": [
              "꽃"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "뭐가"
            ],
            "count": 8
          },
          {
            "tokens": [
              "받았어"
            ],
            "count": 7
          },
          {
            "tokens": [
              "뭐"
            ],
            "count": 4
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰʌ̹nmuɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-선택",
      "targetTokens": [
        "선택"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "달리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "욕"
            ],
            "count": 1
          },
          {
            "tokens": [
              "좋은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "받은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "설거지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "여지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰʌ̹ntʰɛ̝k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-세대",
      "targetTokens": [
        "세대"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그"
            ],
            "count": 2
          },
          {
            "tokens": [
              "젊은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "니"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "경쟁회피적인"
            ],
            "count": 1
          },
          {
            "tokens": [
              "꿀"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰe̞dɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-세상",
      "targetTokens": [
        "세상"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같아"
            ],
            "count": 1
          },
          {
            "tokens": [
              "것임"
            ],
            "count": 1
          },
          {
            "tokens": [
              "넘치는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "참"
            ],
            "count": 2
          },
          {
            "tokens": [
              "걱정"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰe̞sʰa̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-세상에",
      "targetTokens": [
        "세상에"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "나"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나만"
            ],
            "count": 1
          },
          {
            "tokens": [
              "별별"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰe̞sʰa̠ŋe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-소개",
      "targetTokens": [
        "소개"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "자기"
            ],
            "count": 2
          },
          {
            "tokens": [
              "누구"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없으면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "시켜줬어"
            ],
            "count": 2
          },
          {
            "tokens": [
              "들어오면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "또"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰo̞ɡɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-소리",
      "targetTokens": [
        "소리"
      ],
      "counts": {
        "phrase": 23
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "으악"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그런"
            ],
            "count": 1
          },
          {
            "tokens": [
              "꾸룩꾸룩"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "마세요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그만하세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나올껄"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰo̞ɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-솔직히",
      "targetTokens": [
        "솔직히"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "간지나다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "봤는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "봤었는데"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "저"
            ],
            "count": 2
          },
          {
            "tokens": [
              "감동했다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그녀가"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰo̞ɭd͡ʑikçi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-수도",
      "targetTokens": [
        "수도"
      ],
      "counts": {
        "phrase": 114
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "걸"
            ],
            "count": 17
          },
          {
            "tokens": [
              "그럴"
            ],
            "count": 14
          },
          {
            "tokens": [
              "있을"
            ],
            "count": 7
          }
        ],
        "right": [
          {
            "tokens": [
              "있어요"
            ],
            "count": 61
          },
          {
            "tokens": [
              "있겠어요"
            ],
            "count": 13
          },
          {
            "tokens": [
              "있지만"
            ],
            "count": 6
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰudo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-수록",
      "targetTokens": [
        "수록"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "빠를"
            ],
            "count": 2
          },
          {
            "tokens": [
              "짧을"
            ],
            "count": 2
          },
          {
            "tokens": [
              "깊었을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좋죠"
            ],
            "count": 3
          },
          {
            "tokens": [
              "기억은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뇌"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰuɾo̞k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-수염",
      "targetTokens": [
        "수염"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "기르고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기를까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "길러볼까"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰujʌ̹m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-수영",
      "targetTokens": [
        "수영"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "닭"
            ],
            "count": 1
          },
          {
            "tokens": [
              "물"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "막"
            ],
            "count": 1
          },
          {
            "tokens": [
              "배울까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "잘하고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰujʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-수준",
      "targetTokens": [
        "수준"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "년도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "는데서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "돌고래"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "낯짝은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내려온"
            ],
            "count": 1
          },
          {
            "tokens": [
              "떨어지다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰud͡ʑun"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-순간",
      "targetTokens": [
        "순간"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마주하는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "기억에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끝인"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나타났을까요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰunɡa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-쉬운",
      "targetTokens": [
        "쉬운"
      ],
      "counts": {
        "phrase": 26
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나"
            ],
            "count": 3
          },
          {
            "tokens": [
              "건"
            ],
            "count": 2
          },
          {
            "tokens": [
              "굉장히"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "일이"
            ],
            "count": 10
          },
          {
            "tokens": [
              "게"
            ],
            "count": 4
          },
          {
            "tokens": [
              "일은"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʃʰɥiun",
          "ʃʰyun"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-스스로",
      "targetTokens": [
        "스스로"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "감정을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "바인지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보며"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그러고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "극복할"
            ],
            "count": 1
          },
          {
            "tokens": [
              "깨달을"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɯsʰɯɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-스키",
      "targetTokens": [
        "스키"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "처음"
            ],
            "count": 2
          },
          {
            "tokens": [
              "강습"
            ],
            "count": 1
          },
          {
            "tokens": [
              "배워보고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɯkçi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-스타일",
      "targetTokens": [
        "스타일"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내"
            ],
            "count": 3
          },
          {
            "tokens": [
              "머리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "새로운"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "도전해"
            ],
            "count": 1
          },
          {
            "tokens": [
              "바꿀까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아니던데"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɯtʰa̠iɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-스트레스",
      "targetTokens": [
        "스트레스"
      ],
      "counts": {
        "phrase": 21
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가족한테"
            ],
            "count": 1
          },
          {
            "tokens": [
              "걸로"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "받아"
            ],
            "count": 5
          },
          {
            "tokens": [
              "받으시는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "받지"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɯtʰɯɾe̞sʰɯ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-슬픈",
      "targetTokens": [
        "슬픈"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이젠"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "노래는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "말이에요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가사"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɯɭpʰɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-습관",
      "targetTokens": [
        "습관"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "기다리는게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말하는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "메모하는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같아"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고치는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "못"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "sʰɯp̚k͈wa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-시간",
      "targetTokens": [
        "시간"
      ],
      "counts": {
        "phrase": 62
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사랑한"
            ],
            "count": 3
          },
          {
            "tokens": [
              "좋은"
            ],
            "count": 3
          },
          {
            "tokens": [
              "힘든"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "만큼"
            ],
            "count": 5
          },
          {
            "tokens": [
              "보내고"
            ],
            "count": 3
          },
          {
            "tokens": [
              "아까워"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɕʰiɡa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-시대",
      "targetTokens": [
        "시대"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뭐라"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다르다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "방식"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɕʰidɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-시발",
      "targetTokens": [
        "시발"
      ],
      "counts": {
        "phrase": 62
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "와"
            ],
            "count": 3
          },
          {
            "tokens": [
              "갈수록"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개끝인데"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "존나"
            ],
            "count": 4
          },
          {
            "tokens": [
              "크크크"
            ],
            "count": 4
          },
          {
            "tokens": [
              "크크크크"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɕʰiba̠ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-시작",
      "targetTokens": [
        "시작"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "새로운"
            ],
            "count": 2
          },
          {
            "tokens": [
              "힘차게"
            ],
            "count": 2
          },
          {
            "tokens": [
              "거"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "응원해요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "되길"
            ],
            "count": 1
          },
          {
            "tokens": [
              "못했겠죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɕʰid͡ʑa̠k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-시험",
      "targetTokens": [
        "시험"
      ],
      "counts": {
        "phrase": 19
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "공무원"
            ],
            "count": 2
          },
          {
            "tokens": [
              "임용"
            ],
            "count": 1
          },
          {
            "tokens": [
              "큰"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "공부"
            ],
            "count": 3
          },
          {
            "tokens": [
              "앞두고"
            ],
            "count": 3
          },
          {
            "tokens": [
              "준비"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɕʰiɦʌ̹m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-신경",
      "targetTokens": [
        "신경"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "생각보다"
            ],
            "count": 2
          },
          {
            "tokens": [
              "겉모습에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "괜히"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "쓰이는"
            ],
            "count": 3
          },
          {
            "tokens": [
              "쓰여"
            ],
            "count": 2
          },
          {
            "tokens": [
              "안"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɕʰinɡjʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-실제로",
      "targetTokens": [
        "실제로"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "백화점"
            ],
            "count": 1
          },
          {
            "tokens": [
              "비"
            ],
            "count": 1
          },
          {
            "tokens": [
              "장동건"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "꺼억"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "봤는데"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɕʰiɭd͡ʑe̞ɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-싫다",
      "targetTokens": [
        "싫다"
      ],
      "counts": {
        "phrase": 20
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가기"
            ],
            "count": 3
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "느낌"
            ],
            "count": 2
          }
        ],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "ɕʰiɭtʰa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-싫은",
      "targetTokens": [
        "싫은"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "공부하기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "구속되기"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "건"
            ],
            "count": 2
          },
          {
            "tokens": [
              "건지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "게"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɕʰiɾɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-심사를",
      "targetTokens": [
        "심사를"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "윤리특별위원회의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "거쳐"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-심해",
      "targetTokens": [
        "심해"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 5
          },
          {
            "tokens": [
              "간섭이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "과소비"
            ],
            "count": 1
          }
        ],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "ɕʰimɦɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-싶다",
      "targetTokens": [
        "싶다"
      ],
      "counts": {
        "phrase": 177
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가고"
            ],
            "count": 19
          },
          {
            "tokens": [
              "먹고"
            ],
            "count": 19
          },
          {
            "tokens": [
              "살고"
            ],
            "count": 13
          }
        ],
        "right": [
          {
            "tokens": [
              "꺼내다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어떻게"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɕʰip̚t͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-싸움",
      "targetTokens": [
        "싸움"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "고독한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대판"
            ],
            "count": 1
          },
          {
            "tokens": [
              "돈"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "이어나가는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "s͈a̠um"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-쓰레기",
      "targetTokens": [
        "쓰레기"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "꽁초랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "노인"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "맞다고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "맞지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "불법투기"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "s͈ɯɾe̞ɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-씨발",
      "targetTokens": [
        "씨발"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "개고수네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개웃기네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기생하다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "크크크"
            ],
            "count": 2
          },
          {
            "tokens": [
              "크크크크"
            ],
            "count": 2
          },
          {
            "tokens": [
              "개꼴려"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɕ͈iba̠ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아냐",
      "targetTokens": [
        "아냐"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거"
            ],
            "count": 2
          },
          {
            "tokens": [
              "굴어버린거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나오다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "높으신분들"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠ɲja̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아니",
      "targetTokens": [
        "아니"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "마시면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "주"
            ],
            "count": 1
          },
          {
            "tokens": [
              "진짜"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그런데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그림장르"
            ],
            "count": 1
          },
          {
            "tokens": [
              "되어요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠ni"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아니다",
      "targetTokens": [
        "아니다"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "것은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "놈"
            ],
            "count": 1
          },
          {
            "tokens": [
              "빠져나가다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "왜캐"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이지랄"
            ],
            "count": 1
          },
          {
            "tokens": [
              "쫄다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠nida̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아니야",
      "targetTokens": [
        "아니야"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거"
            ],
            "count": 2
          },
          {
            "tokens": [
              "게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고장난거"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그"
            ],
            "count": 1
          },
          {
            "tokens": [
              "연락이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠nija̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아니하였을",
      "targetTokens": [
        "아니하였을"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "의결되지"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "때에는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아닌",
      "targetTokens": [
        "아닌"
      ],
      "counts": {
        "phrase": 23
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "아무것도"
            ],
            "count": 4
          },
          {
            "tokens": [
              "건"
            ],
            "count": 2
          },
          {
            "tokens": [
              "겉모습이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "거"
            ],
            "count": 6
          },
          {
            "tokens": [
              "것"
            ],
            "count": 5
          },
          {
            "tokens": [
              "건"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠nin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아님",
      "targetTokens": [
        "아님"
      ],
      "counts": {
        "phrase": 17
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "장난"
            ],
            "count": 3
          },
          {
            "tokens": [
              "계통"
            ],
            "count": 1
          },
          {
            "tokens": [
              "구"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다른"
            ],
            "count": 1
          },
          {
            "tokens": [
              "동네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "옷"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠nim"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아들",
      "targetTokens": [
        "아들"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그래서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "매점"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이장"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "데꼬"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뒤진"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때매"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠dɯɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아름다운",
      "targetTokens": [
        "아름다운"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "이별은"
            ],
            "count": 3
          },
          {
            "tokens": [
              "곳이죠"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나이테예요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠ɾɯmda̠un"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아무",
      "targetTokens": [
        "아무"
      ],
      "counts": {
        "phrase": 19
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "격렬하게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "까먹고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자들은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "것도"
            ],
            "count": 7
          },
          {
            "tokens": [
              "생각"
            ],
            "count": 4
          },
          {
            "tokens": [
              "상관"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠mu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아무래도",
      "targetTokens": [
        "아무래도"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "경우가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고백은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그런"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그렇겠죠"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그렇죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈa̠ːmuɾɛ̝do̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아무리",
      "targetTokens": [
        "아무리"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "감리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자친구한테"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마음을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "열심히"
            ],
            "count": 2
          },
          {
            "tokens": [
              "개좆빡세게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "국뽕"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠muɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아예",
      "targetTokens": [
        "아예"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "물론"
            ],
            "count": 1
          },
          {
            "tokens": [
              "애가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "쪽을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다른"
            ],
            "count": 1
          },
          {
            "tokens": [
              "모르는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "몰라"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠je̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아이돌",
      "targetTokens": [
        "아이돌"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "케이팝"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "문화"
            ],
            "count": 1
          },
          {
            "tokens": [
              "쇼케이스"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠ido̞ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아주",
      "targetTokens": [
        "아주"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그사람도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "의미는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가끔은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "넓답니다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "오래전"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠d͡ʑu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아직",
      "targetTokens": [
        "아직"
      ],
      "counts": {
        "phrase": 61
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "싶은데"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같은데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "걸"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "많이"
            ],
            "count": 7
          },
          {
            "tokens": [
              "마음의"
            ],
            "count": 2
          },
          {
            "tokens": [
              "못하는게"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠d͡ʑik̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아침",
      "targetTokens": [
        "아침"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "매일"
            ],
            "count": 5
          },
          {
            "tokens": [
              "오랜만에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "월요일"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "정류장에서"
            ],
            "count": 4
          },
          {
            "tokens": [
              "꼭꼭"
            ],
            "count": 1
          },
          {
            "tokens": [
              "단순업무"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠t͡ɕʰim"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아프다",
      "targetTokens": [
        "아프다"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그래도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나도"
            ],
            "count": 1
          }
        ],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "a̠pʰɯda̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-아픈",
      "targetTokens": [
        "아픈"
      ],
      "counts": {
        "phrase": 23
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가슴"
            ],
            "count": 6
          },
          {
            "tokens": [
              "마음"
            ],
            "count": 3
          },
          {
            "tokens": [
              "당신만"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "만큼"
            ],
            "count": 3
          },
          {
            "tokens": [
              "것도"
            ],
            "count": 2
          },
          {
            "tokens": [
              "이별을"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠pʰɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-안경",
      "targetTokens": [
        "안경"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다른"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "벗었는데"
            ],
            "count": 2
          },
          {
            "tokens": [
              "벗으니까"
            ],
            "count": 2
          },
          {
            "tokens": [
              "쓰는"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠nɡjʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-안녕",
      "targetTokens": [
        "안녕"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이제"
            ],
            "count": 2
          },
          {
            "tokens": [
              "이젠"
            ],
            "count": 2
          },
          {
            "tokens": [
              "정말"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "이라고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "잘가"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠nɲjʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-안와",
      "targetTokens": [
        "안와"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "답장이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "잠이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "답이"
            ],
            "count": 1
          }
        ],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "a̠nwa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-안해",
      "targetTokens": [
        "안해"
      ],
      "counts": {
        "phrase": 17
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "사과를"
            ],
            "count": 2
          },
          {
            "tokens": [
              "프사로"
            ],
            "count": 2
          }
        ],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "a̠nɦɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-않다",
      "targetTokens": [
        "않다"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "늦지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다르다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "싶지"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "응응"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠ntʰa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-않은",
      "targetTokens": [
        "않은"
      ],
      "counts": {
        "phrase": 34
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "쉽지"
            ],
            "count": 6
          },
          {
            "tokens": [
              "짧지"
            ],
            "count": 5
          },
          {
            "tokens": [
              "부담스럽지"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "것"
            ],
            "count": 3
          },
          {
            "tokens": [
              "거"
            ],
            "count": 2
          },
          {
            "tokens": [
              "날이"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠nɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-앞머리",
      "targetTokens": [
        "앞머리"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "길러볼까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내릴까봐"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다시"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "a̠mmʌ̹ɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-애가",
      "targetTokens": [
        "애가"
      ],
      "counts": {
        "phrase": 23
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 12
          },
          {
            "tokens": [
              "고백한"
            ],
            "count": 3
          },
          {
            "tokens": [
              "그"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "생겼으면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "있는데"
            ],
            "count": 2
          },
          {
            "tokens": [
              "톡이"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɛ̝ɡa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-애기",
      "targetTokens": [
        "애기"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "쉬면서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "싱싱한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "울"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "너무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "안"
            ],
            "count": 1
          },
          {
            "tokens": [
              "일찍"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɛ̝ɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-약속",
      "targetTokens": [
        "약속"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "계속되는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자애랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내일"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "끝나고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "있는데"
            ],
            "count": 2
          },
          {
            "tokens": [
              "파토"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ja̠ks͈o̞k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-얘기",
      "targetTokens": [
        "얘기"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "된다면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "실붕이들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같아요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "년도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아니놐"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jɛ̝ɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-어느",
      "targetTokens": [
        "어느"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "괜찮지만"
            ],
            "count": 1
          },
          {
            "tokens": [
              "루시리우를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "싶은데"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "정도"
            ],
            "count": 3
          },
          {
            "tokens": [
              "것이든"
            ],
            "count": 1
          },
          {
            "tokens": [
              "결정을"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹nɯ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-어느덧",
      "targetTokens": [
        "어느덧"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "헤어진지"
            ],
            "count": 3
          },
          {
            "tokens": [
              "하다보면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "헤어진지도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "한달"
            ],
            "count": 2
          },
          {
            "tokens": [
              "두달이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "반년"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹nɯdʌ̹t̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-어디",
      "targetTokens": [
        "어디"
      ],
      "counts": {
        "phrase": 26
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다"
            ],
            "count": 3
          },
          {
            "tokens": [
              "개조센"
            ],
            "count": 1
          },
          {
            "tokens": [
              "교회끝나고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "갔나"
            ],
            "count": 2
          },
          {
            "tokens": [
              "있을까"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹di"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-어때",
      "targetTokens": [
        "어때"
      ],
      "counts": {
        "phrase": 38
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남자"
            ],
            "count": 4
          },
          {
            "tokens": [
              "사람"
            ],
            "count": 3
          },
          {
            "tokens": [
              "여자"
            ],
            "count": 3
          }
        ],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹t͈ɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-어떤",
      "targetTokens": [
        "어떤"
      ],
      "counts": {
        "phrase": 60
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "듣는데"
            ],
            "count": 2
          },
          {
            "tokens": [
              "자꾸"
            ],
            "count": 2
          },
          {
            "tokens": [
              "좋아하는거"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "남자애가"
            ],
            "count": 3
          },
          {
            "tokens": [
              "사람이랑"
            ],
            "count": 3
          },
          {
            "tokens": [
              "남자가"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹t͈ʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-어려운",
      "targetTokens": [
        "어려운"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가장"
            ],
            "count": 2
          },
          {
            "tokens": [
              "내리기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "더"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "것"
            ],
            "count": 3
          },
          {
            "tokens": [
              "게"
            ],
            "count": 2
          },
          {
            "tokens": [
              "일이에요"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹ɾjʌ̹un"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-어서",
      "targetTokens": [
        "어서"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "어서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "고백해봐요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "따듯한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어서"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹sʰʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-어제",
      "targetTokens": [
        "어제"
      ],
      "counts": {
        "phrase": 32
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "결국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "연상녀랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "함께하는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "새벽에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "짝남이랑"
            ],
            "count": 2
          },
          {
            "tokens": [
              "헤어진"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹d͡ʑe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-어차피",
      "targetTokens": [
        "어차피"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "걸"
            ],
            "count": 1
          },
          {
            "tokens": [
              "결과는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "년차다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "구급차"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대가리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대체재"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹t͡ɕʰa̠pʰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-언제",
      "targetTokens": [
        "언제"
      ],
      "counts": {
        "phrase": 21
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "공부"
            ],
            "count": 1
          },
          {
            "tokens": [
              "군대"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자한테"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다"
            ],
            "count": 3
          },
          {
            "tokens": [
              "설레"
            ],
            "count": 2
          },
          {
            "tokens": [
              "기다려"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹nd͡ʑe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-언제나",
      "targetTokens": [
        "언제나"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이별은"
            ],
            "count": 3
          },
          {
            "tokens": [
              "짝사랑은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "답은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "고독할까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내"
            ],
            "count": 1
          },
          {
            "tokens": [
              "맛있어요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹nd͡ʑe̞na̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-언젠가",
      "targetTokens": [
        "언젠가"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "다"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그런"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나아지겠죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹nd͡ʑe̞nɡa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-얼굴",
      "targetTokens": [
        "얼굴"
      ],
      "counts": {
        "phrase": 29
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "걍"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그냥"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그리고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "달린거"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹ɭɡuɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-얼른",
      "targetTokens": [
        "얼른"
      ],
      "counts": {
        "phrase": 29
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그러면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "답이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "주무세요"
            ],
            "count": 3
          },
          {
            "tokens": [
              "떨쳐버리세요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "갚고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹ɭɭɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-얼마",
      "targetTokens": [
        "얼마"
      ],
      "counts": {
        "phrase": 19
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "만난지"
            ],
            "count": 4
          },
          {
            "tokens": [
              "헤어진지"
            ],
            "count": 2
          },
          {
            "tokens": [
              "결혼"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "안됐는데"
            ],
            "count": 9
          },
          {
            "tokens": [
              "안"
            ],
            "count": 2
          },
          {
            "tokens": [
              "남지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹ɭma̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-얼마나",
      "targetTokens": [
        "얼마나"
      ],
      "counts": {
        "phrase": 21
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "돈"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "들까"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가지고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "간섭"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹ɭma̠na̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-엄마",
      "targetTokens": [
        "엄마"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "리얼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "오늘따라"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "말씀"
            ],
            "count": 2
          },
          {
            "tokens": [
              "밥"
            ],
            "count": 2
          },
          {
            "tokens": [
              "보고"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹mma̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-엄청",
      "targetTokens": [
        "엄청"
      ],
      "counts": {
        "phrase": 39
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "소액결제"
            ],
            "count": 2
          },
          {
            "tokens": [
              "퇴근길"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가사가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "나왔어"
            ],
            "count": 2
          },
          {
            "tokens": [
              "막혀"
            ],
            "count": 2
          },
          {
            "tokens": [
              "막히네"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹mt͡ɕʰʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-업무",
      "targetTokens": [
        "업무"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "끝내고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "능력이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "스트레스"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹mmu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-없는",
      "targetTokens": [
        "없는"
      ],
      "counts": {
        "phrase": 95
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "수"
            ],
            "count": 17
          },
          {
            "tokens": [
              "관심"
            ],
            "count": 5
          },
          {
            "tokens": [
              "관심이"
            ],
            "count": 4
          }
        ],
        "right": [
          {
            "tokens": [
              "거"
            ],
            "count": 10
          },
          {
            "tokens": [
              "것"
            ],
            "count": 9
          },
          {
            "tokens": [
              "듯"
            ],
            "count": 4
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹mnɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-없다",
      "targetTokens": [
        "없다"
      ],
      "counts": {
        "phrase": 30
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "상관"
            ],
            "count": 2
          },
          {
            "tokens": [
              "거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "게"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "내가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "놈"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다시"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈɘːp̚t͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-없음",
      "targetTokens": [
        "없음"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "여지"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사회적으로"
            ],
            "count": 1
          },
          {
            "tokens": [
              "한번"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹ps͈ɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-없이",
      "targetTokens": [
        "없이"
      ],
      "counts": {
        "phrase": 24
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "생각"
            ],
            "count": 4
          },
          {
            "tokens": [
              "미련"
            ],
            "count": 2
          },
          {
            "tokens": [
              "한"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "살고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "날렵하고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "놀고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ʌ̹pɕ͈i"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-에서",
      "targetTokens": [
        "에서"
      ],
      "counts": {
        "phrase": 25
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "한국"
            ],
            "count": 2
          },
          {
            "tokens": [
              "게임"
            ],
            "count": 1
          },
          {
            "tokens": [
              "군대"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가장"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개쳐웃었네"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "e̞sʰʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-여기",
      "targetTokens": [
        "여기"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "언제나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "추분문제"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "깨"
            ],
            "count": 1
          },
          {
            "tokens": [
              "댓글들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹ɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-여드름",
      "targetTokens": [
        "여드름"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "큰"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "났어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때매"
            ],
            "count": 1
          },
          {
            "tokens": [
              "손으로"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹dɯɾɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-여러",
      "targetTokens": [
        "여러"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "몸이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가장해서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나라임"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "번"
            ],
            "count": 3
          },
          {
            "tokens": [
              "개"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개면"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹ɾʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-여자",
      "targetTokens": [
        "여자"
      ],
      "counts": {
        "phrase": 57
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 9
          },
          {
            "tokens": [
              "다른"
            ],
            "count": 2
          },
          {
            "tokens": [
              "결혼"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "어때"
            ],
            "count": 3
          },
          {
            "tokens": [
              "때문에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹d͡ʑa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-여전히",
      "targetTokens": [
        "여전히"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "괜찮아졋지만"
            ],
            "count": 1
          },
          {
            "tokens": [
              "넘었는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시간은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "괴롭다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그리운가봐요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹d͡ʑʌ̹nʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-여행",
      "targetTokens": [
        "여행"
      ],
      "counts": {
        "phrase": 31
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "혼자"
            ],
            "count": 6
          },
          {
            "tokens": [
              "가족"
            ],
            "count": 2
          },
          {
            "tokens": [
              "타고"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "가고"
            ],
            "count": 3
          },
          {
            "tokens": [
              "어디로"
            ],
            "count": 2
          },
          {
            "tokens": [
              "왔는데"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹ɦɛ̝ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-역시",
      "targetTokens": [
        "역시"
      ],
      "counts": {
        "phrase": 23
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거지나라"
            ],
            "count": 1
          },
          {
            "tokens": [
              "게임"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그게"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "갓본"
            ],
            "count": 1
          },
          {
            "tokens": [
              "거지떼들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기억하고싶은것만"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹kɕ͈i"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-연기",
      "targetTokens": [
        "연기"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "보니까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사이코패스"
            ],
            "count": 1
          },
          {
            "tokens": [
              "오"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개못하는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개못함"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹nɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-연락",
      "targetTokens": [
        "연락"
      ],
      "counts": {
        "phrase": 82
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그냥"
            ],
            "count": 2
          },
          {
            "tokens": [
              "없으면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "여자친구"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "안"
            ],
            "count": 9
          },
          {
            "tokens": [
              "하지"
            ],
            "count": 4
          },
          {
            "tokens": [
              "문제로"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹ɭɭa̠k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-연락처",
      "targetTokens": [
        "연락처"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "길거리에서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "못나는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "외국인인데"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "물어보면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "물어보는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "물어봐도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹ɭɭa̠k̚t͡ɕʰʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-연애",
      "targetTokens": [
        "연애"
      ],
      "counts": {
        "phrase": 84
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "년"
            ],
            "count": 6
          },
          {
            "tokens": [
              "장거리"
            ],
            "count": 3
          },
          {
            "tokens": [
              "랜선"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "하고"
            ],
            "count": 5
          },
          {
            "tokens": [
              "어떻게"
            ],
            "count": 4
          },
          {
            "tokens": [
              "해도"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹nɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-연예인",
      "targetTokens": [
        "연예인"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "위"
            ],
            "count": 1
          },
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "진심"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "걱정"
            ],
            "count": 1
          },
          {
            "tokens": [
              "걱정이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹ɲje̞in"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-열심히",
      "targetTokens": [
        "열심히"
      ],
      "counts": {
        "phrase": 33
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "더"
            ],
            "count": 3
          },
          {
            "tokens": [
              "뭐든"
            ],
            "count": 2
          },
          {
            "tokens": [
              "아무리"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "하는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "하면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "한"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹ɭɕʰimʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-영원히",
      "targetTokens": [
        "영원히"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그나마인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기억"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "메좆"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없앨"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이것만"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹ŋwʌ̹nʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-영화",
      "targetTokens": [
        "영화"
      ],
      "counts": {
        "phrase": 20
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "관련"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나온"
            ],
            "count": 1
          },
          {
            "tokens": [
              "노력해보면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "보자고"
            ],
            "count": 3
          },
          {
            "tokens": [
              "같은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "데이트"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jʌ̹ŋβwa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-예쁘다",
      "targetTokens": [
        "예쁘다"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "벚꽃"
            ],
            "count": 1
          },
          {
            "tokens": [
              "슈퍼문이라더니"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사진"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "je̞p͈ɯda̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-예쁜",
      "targetTokens": [
        "예쁜"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "마음이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "당연히"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사람"
            ],
            "count": 2
          },
          {
            "tokens": [
              "거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "건"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "je̞p͈ɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-오늘",
      "targetTokens": [
        "오늘"
      ],
      "counts": {
        "phrase": 139
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나"
            ],
            "count": 3
          },
          {
            "tokens": [
              "아"
            ],
            "count": 3
          },
          {
            "tokens": [
              "괜찮다가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "너무"
            ],
            "count": 5
          },
          {
            "tokens": [
              "또"
            ],
            "count": 5
          },
          {
            "tokens": [
              "마지막"
            ],
            "count": 4
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "o̞nɯɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-오래",
      "targetTokens": [
        "오래"
      ],
      "counts": {
        "phrase": 44
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 7
          },
          {
            "tokens": [
              "더"
            ],
            "count": 3
          },
          {
            "tokens": [
              "썸을"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "걸려"
            ],
            "count": 4
          },
          {
            "tokens": [
              "만날"
            ],
            "count": 4
          },
          {
            "tokens": [
              "못"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "o̞ɾɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-오랜",
      "targetTokens": [
        "오랜"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "연애로"
            ],
            "count": 2
          },
          {
            "tokens": [
              "사랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시간을"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "o̞ɾɛ̝n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-오랫동안",
      "targetTokens": [
        "오랫동안"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "건설업"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그후로"
            ],
            "count": 1
          },
          {
            "tokens": [
              "금사빠라서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "썸만"
            ],
            "count": 2
          },
          {
            "tokens": [
              "겉돌음"
            ],
            "count": 1
          },
          {
            "tokens": [
              "답장이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "o̞ɾɛ̝t̚t͈o̞ŋa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-오빠",
      "targetTokens": [
        "오빠"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그냥"
            ],
            "count": 2
          },
          {
            "tokens": [
              "이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "동생으로"
            ],
            "count": 2
          },
          {
            "tokens": [
              "게임"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나를"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "o̞p͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-오지",
      "targetTokens": [
        "오지"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "놀다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "쉽게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "긴"
            ],
            "count": 1
          },
          {
            "tokens": [
              "않아요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "않았나봐요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "o̞d͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-오토바이",
      "targetTokens": [
        "오토바이"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "딸배새끼들"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "타고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "빡이친다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "o̞tʰo̞ba̠i"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-오히려",
      "targetTokens": [
        "오히려"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "경상도새끼까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그럼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "알았는데"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "기성세대들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내부가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "도움이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "o̞ʝiɾjʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-올해",
      "targetTokens": [
        "올해"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "반배정부터"
            ],
            "count": 1
          },
          {
            "tokens": [
              "살"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "왜"
            ],
            "count": 2
          },
          {
            "tokens": [
              "계속"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끝났다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "o̞ɾɦɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-완전",
      "targetTokens": [
        "완전"
      ],
      "counts": {
        "phrase": 20
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "결국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나한테만은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "벗고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "계탄"
            ],
            "count": 1
          },
          {
            "tokens": [
              "귀여워"
            ],
            "count": 1
          },
          {
            "tokens": [
              "귀엽죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "wa̠nd͡ʑʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-완전히",
      "targetTokens": [
        "완전히"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "마음이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생각"
            ],
            "count": 1
          },
          {
            "tokens": [
              "싸우고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "기억에서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끝나버린"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끝났네"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "wa̠nd͡ʑʌ̹nʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-외로운",
      "targetTokens": [
        "외로운"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "연애중인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "혼자는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "계절이죠"
            ],
            "count": 1
          },
          {
            "tokens": [
              "느낌이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "동물이죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ø̞ɾo̞un",
          "we̞ɾo̞un"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-외모",
      "targetTokens": [
        "외모"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "저런"
            ],
            "count": 2
          },
          {
            "tokens": [
              "내"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가진"
            ],
            "count": 1
          },
          {
            "tokens": [
              "맘에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "면"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ø̞mo̞",
          "we̞mo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-요즘",
      "targetTokens": [
        "요즘"
      ],
      "counts": {
        "phrase": 47
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "꼰대들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남사친인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "드셨지만"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "눈에"
            ],
            "count": 4
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 3
          },
          {
            "tokens": [
              "자꾸"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "jod͡ʑɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-용기",
      "targetTokens": [
        "용기"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "꿈에서도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "내보세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없어서"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "joŋɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-용돈",
      "targetTokens": [
        "용돈"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "받다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "헤헤"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "넘"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "달라고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "joŋdo̞n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-우리",
      "targetTokens": [
        "우리"
      ],
      "counts": {
        "phrase": 40
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "짝녀가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그때는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "반"
            ],
            "count": 5
          },
          {
            "tokens": [
              "반에"
            ],
            "count": 3
          },
          {
            "tokens": [
              "과에서"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "uɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-우린",
      "targetTokens": [
        "우린"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "날씨"
            ],
            "count": 1
          },
          {
            "tokens": [
              "당연한건데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "상처들로"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "걱정을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그렇게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "uɾin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-우산",
      "targetTokens": [
        "우산"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "비오는데"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "또"
            ],
            "count": 3
          },
          {
            "tokens": [
              "같은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "놓고왔다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "usʰa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-우선",
      "targetTokens": [
        "우선"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "관련"
            ],
            "count": 1
          },
          {
            "tokens": [
              "꾸준히"
            ],
            "count": 1
          },
          {
            "tokens": [
              "부딪혀봅시다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "usʰʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-우연히",
      "targetTokens": [
        "우연히"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "자꾸"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그녀를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "또"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마주쳤군요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ujʌ̹nʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-우웅",
      "targetTokens": [
        "우웅"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "쾅쾅"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [
        {
          "heardTokens": [
            "우우웅"
          ],
          "count": 1,
          "sourceId": "ugtphon-ko"
        }
      ],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-운동",
      "targetTokens": [
        "운동"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "무슨"
            ],
            "count": 1
          },
          {
            "tokens": [
              "헬스장에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "헬스장에서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "잘"
            ],
            "count": 2
          },
          {
            "tokens": [
              "잘하는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "좀"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "undo̞ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-원래",
      "targetTokens": [
        "원래"
      ],
      "counts": {
        "phrase": 25
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나라"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자들은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "경상도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그냥"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "wʌ̹ɭɭɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-원피스",
      "targetTokens": [
        "원피스"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "때"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "망했다던데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "입는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "입을까"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "wʌ̹npʰisʰɯ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-월급",
      "targetTokens": [
        "월급"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "생산직"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "들어왔어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받아서"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "wʌ̹ɭɡɯp̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-위로",
      "targetTokens": [
        "위로"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "정치권"
            ],
            "count": 1
          },
          {
            "tokens": [
              "제가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "많이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받을"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɥiɾo̞",
          "yɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-위배되는",
      "targetTokens": [
        "위배되는"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "자치법규에"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "행위를"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-위해",
      "targetTokens": [
        "위해"
      ],
      "counts": {
        "phrase": 25
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "당신을"
            ],
            "count": 3
          },
          {
            "tokens": [
              "받기"
            ],
            "count": 2
          },
          {
            "tokens": [
              "서로를"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "그게"
            ],
            "count": 2
          },
          {
            "tokens": [
              "좋은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɥiɦɛ̝",
          "yɦɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-유유",
      "targetTokens": [
        "유유"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "먹고싶어요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받을껄"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보여요"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "귀신이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "돈까스"
            ],
            "count": 1
          },
          {
            "tokens": [
              "하다가"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "juju"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-윤리특별위원회의",
      "targetTokens": [
        "윤리특별위원회의"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "하면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "심사를"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-으로",
      "targetTokens": [
        "으로"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내용"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대상"
            ],
            "count": 1
          },
          {
            "tokens": [
              "방송이후"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "괜찬아졌네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만들게"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɯɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-은근",
      "targetTokens": [
        "은근"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "교양수업"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람들"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "기분이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많아요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɯnɡɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-은연",
      "targetTokens": [
        "은연"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "중에"
            ],
            "count": 6
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɯɲjʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-음악",
      "targetTokens": [
        "음악"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "경쾌한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "신나는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "푸는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "들어보세요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "들으면서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어때요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɯma̠k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-응응",
      "targetTokens": [
        "응응"
      ],
      "counts": {
        "phrase": 25
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "개씹효자노"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개좋음"
            ],
            "count": 1
          },
          {
            "tokens": [
              "공부중"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "건강하게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "굳이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그리고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɯŋɯŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-의결되지",
      "targetTokens": [
        "의결되지"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "제명이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "아니하였을"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-의결로써",
      "targetTokens": [
        "의결로써"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거쳐"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "징계할"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-의결할",
      "targetTokens": [
        "의결할"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "종류를"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "수"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-의미",
      "targetTokens": [
        "의미"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "것은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "것이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "무슨"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "부여"
            ],
            "count": 2
          },
          {
            "tokens": [
              "없는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "있는"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɰimi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-의사",
      "targetTokens": [
        "의사"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "확실한"
            ],
            "count": 3
          },
          {
            "tokens": [
              "정확하게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "하다가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "제대해놓고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "중"
            ],
            "count": 1
          },
          {
            "tokens": [
              "표시를"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɰisʰa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-의외로",
      "targetTokens": [
        "의외로"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "양남들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "음악이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "괜찮은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "병신들이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "에구구"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɰiø̞ɾo̞",
          "ɰiwe̞ɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이거",
      "targetTokens": [
        "이거"
      ],
      "counts": {
        "phrase": 24
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "검사"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "모았을까"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "썸"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가지고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고민이네"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɡʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이다",
      "targetTokens": [
        "이다"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "군첩우뽕"
            ],
            "count": 1
          },
          {
            "tokens": [
              "글"
            ],
            "count": 1
          },
          {
            "tokens": [
              "답"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "감사감사"
            ],
            "count": 1
          },
          {
            "tokens": [
              "크크크크"
            ],
            "count": 1
          },
          {
            "tokens": [
              "크크크크크크크크크크"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ida̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이런",
      "targetTokens": [
        "이런"
      ],
      "counts": {
        "phrase": 43
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "왜"
            ],
            "count": 2
          },
          {
            "tokens": [
              "결국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "난"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "내가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "느낌"
            ],
            "count": 2
          },
          {
            "tokens": [
              "상황"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɾʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이렇게",
      "targetTokens": [
        "이렇게"
      ],
      "counts": {
        "phrase": 78
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "왜"
            ],
            "count": 27
          },
          {
            "tokens": [
              "결국"
            ],
            "count": 3
          },
          {
            "tokens": [
              "그냥"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "많지"
            ],
            "count": 4
          },
          {
            "tokens": [
              "또"
            ],
            "count": 3
          },
          {
            "tokens": [
              "많이"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɾʌ̹kʰe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이름",
      "targetTokens": [
        "이름"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람"
            ],
            "count": 1
          },
          {
            "tokens": [
              "엄마"
            ],
            "count": 1
          },
          {
            "tokens": [
              "재규야"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뭐라고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "알려줘"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɾɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이미",
      "targetTokens": [
        "이미"
      ],
      "counts": {
        "phrase": 21
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "결국은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "년들은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "고기에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "공개해놓고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그럴"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "imi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이번",
      "targetTokens": [
        "이번"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "획득한거"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "달에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "명절에는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "방학에"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ibʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이별",
      "targetTokens": [
        "이별"
      ],
      "counts": {
        "phrase": 163
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "후"
            ],
            "count": 5
          },
          {
            "tokens": [
              "그리고"
            ],
            "count": 3
          },
          {
            "tokens": [
              "환승"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "후"
            ],
            "count": 23
          },
          {
            "tokens": [
              "이야기"
            ],
            "count": 6
          },
          {
            "tokens": [
              "앞에"
            ],
            "count": 5
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈiːbjʌ̹ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이쁘다",
      "targetTokens": [
        "이쁘다"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "노무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "밟다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "건강하게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "누나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "리얼"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ip͈ɯda̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이사",
      "targetTokens": [
        "이사"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남자애가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "셀프"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아파트로"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가기로"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가야"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "isʰa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이상",
      "targetTokens": [
        "이상"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "더"
            ],
            "count": 9
          },
          {
            "tokens": [
              "만원"
            ],
            "count": 1
          },
          {
            "tokens": [
              "번"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "나한테"
            ],
            "count": 1
          },
          {
            "tokens": [
              "동네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "isʰa̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이야기",
      "targetTokens": [
        "이야기"
      ],
      "counts": {
        "phrase": 33
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이별"
            ],
            "count": 6
          },
          {
            "tokens": [
              "무서운"
            ],
            "count": 2
          },
          {
            "tokens": [
              "저랑"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "해요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "해줄까"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같아서겠죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ija̠ɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이유",
      "targetTokens": [
        "이유"
      ],
      "counts": {
        "phrase": 19
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "하는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "힘든"
            ],
            "count": 2
          },
          {
            "tokens": [
              "갤럭시"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "내꺼니까"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마케팅"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iju"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이잉",
      "targetTokens": [
        "이잉"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "유유"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [
        {
          "heardTokens": [
            "이이잉"
          ],
          "count": 1,
          "sourceId": "ugtphon-ko"
        }
      ],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이제",
      "targetTokens": [
        "이제"
      ],
      "counts": {
        "phrase": 188
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너도"
            ],
            "count": 9
          },
          {
            "tokens": [
              "사람은"
            ],
            "count": 3
          },
          {
            "tokens": [
              "나"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "그만"
            ],
            "count": 9
          },
          {
            "tokens": [
              "다컷으니"
            ],
            "count": 9
          },
          {
            "tokens": [
              "정말"
            ],
            "count": 6
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "id͡ʑe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이제야",
      "targetTokens": [
        "이제야"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "개월"
            ],
            "count": 1
          },
          {
            "tokens": [
              "빌어먹을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "한달"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "깨달음"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "느낌온다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "id͡ʑe̞ja̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-이해",
      "targetTokens": [
        "이해"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "고충"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "도저히"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "되네요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "못"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɦɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-인간",
      "targetTokens": [
        "인간"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "답"
            ],
            "count": 1
          },
          {
            "tokens": [
              "똑같은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "로봇"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "관계가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "감시"
            ],
            "count": 1
          },
          {
            "tokens": [
              "같아"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "inɡa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-인기",
      "targetTokens": [
        "인기"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "지금은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "최신"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "차트를"
            ],
            "count": 2
          },
          {
            "tokens": [
              "많아서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많으려면"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ink͈i"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-인생",
      "targetTokens": [
        "인생"
      ],
      "counts": {
        "phrase": 21
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내"
            ],
            "count": 4
          },
          {
            "tokens": [
              "경력"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다니다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "공부한건가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "답"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "insʰɛ̝ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-인정",
      "targetTokens": [
        "인정"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그걸"
            ],
            "count": 1
          },
          {
            "tokens": [
              "는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "던파"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "받고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "받을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ind͡ʑʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-인턴",
      "targetTokens": [
        "인턴"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이제"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그만두고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "됐어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때려"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "intʰʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-인형",
      "targetTokens": [
        "인형"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "뽑은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "선물로"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아시안"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "뽑기"
            ],
            "count": 4
          },
          {
            "tokens": [
              "선물"
            ],
            "count": 2
          },
          {
            "tokens": [
              "때리는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "inʝjʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-일단",
      "targetTokens": [
        "일단"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "해서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "현상범사냥꾼도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "나왔어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "느개비애미부터"
            ],
            "count": 1
          },
          {
            "tokens": [
              "늦지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɭda̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-일도",
      "targetTokens": [
        "일도"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "개인적인"
            ],
            "count": 1
          },
          {
            "tokens": [
              "게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내일"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "없어"
            ],
            "count": 2
          },
          {
            "tokens": [
              "다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많을"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɭdo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-일본",
      "targetTokens": [
        "일본"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가진"
            ],
            "count": 1
          },
          {
            "tokens": [
              "귀칼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "글구"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "건축물"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남배우"
            ],
            "count": 1
          },
          {
            "tokens": [
              "민좆당"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɭbo̞n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-일이",
      "targetTokens": [
        "일이"
      ],
      "counts": {
        "phrase": 60
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "쉬운"
            ],
            "count": 10
          },
          {
            "tokens": [
              "그런"
            ],
            "count": 2
          },
          {
            "tokens": [
              "되는"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "있었나봐요"
            ],
            "count": 11
          },
          {
            "tokens": [
              "없네"
            ],
            "count": 3
          },
          {
            "tokens": [
              "뜻대로"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-일주일",
      "targetTokens": [
        "일주일"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "겨우"
            ],
            "count": 1
          },
          {
            "tokens": [
              "딱"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이별"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "됐네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "째네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "후"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɭd͡ʑuiɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-일찍",
      "targetTokens": [
        "일찍"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "더"
            ],
            "count": 3
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "분씩"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "주무세요"
            ],
            "count": 3
          },
          {
            "tokens": [
              "가고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가서"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɭt͡ɕ͈ik̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-일차",
      "targetTokens": [
        "일차"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "이별"
            ],
            "count": 1
          },
          {
            "tokens": [
              "점점"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "iɭt͡ɕʰa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-있는",
      "targetTokens": [
        "있는"
      ],
      "counts": {
        "phrase": 141
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "수"
            ],
            "count": 49
          },
          {
            "tokens": [
              "관심"
            ],
            "count": 5
          },
          {
            "tokens": [
              "옆에"
            ],
            "count": 4
          }
        ],
        "right": [
          {
            "tokens": [
              "것"
            ],
            "count": 8
          },
          {
            "tokens": [
              "사람이"
            ],
            "count": 8
          },
          {
            "tokens": [
              "거예요"
            ],
            "count": 5
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "innɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-있다",
      "targetTokens": [
        "있다"
      ],
      "counts": {
        "phrase": 21
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "수"
            ],
            "count": 7
          },
          {
            "tokens": [
              "간첩"
            ],
            "count": 1
          },
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "걍"
            ],
            "count": 1
          },
          {
            "tokens": [
              "놈"
            ],
            "count": 1
          },
          {
            "tokens": [
              "는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "it̚t͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        },
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-있음",
      "targetTokens": [
        "있음"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가난해지고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대출해주고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "기득권"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "중소기업"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "is͈ɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-자격증",
      "targetTokens": [
        "자격증"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "드론"
            ],
            "count": 1
          },
          {
            "tokens": [
              "전문"
            ],
            "count": 1
          },
          {
            "tokens": [
              "조종사"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "딸까"
            ],
            "count": 2
          },
          {
            "tokens": [
              "따면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "따야하나"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠ɡjʌ̹k̚t͡ɕ͈ɯŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-자고",
      "targetTokens": [
        "자고"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "먹고"
            ],
            "count": 3
          },
          {
            "tokens": [
              "걍"
            ],
            "count": 1
          },
          {
            "tokens": [
              "깔고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "일어났더니"
            ],
            "count": 2
          },
          {
            "tokens": [
              "있을지도"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그게"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠ɡo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-자기",
      "targetTokens": [
        "자기"
      ],
      "counts": {
        "phrase": 26
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "꾸준한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "복제가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "소개"
            ],
            "count": 2
          },
          {
            "tokens": [
              "전에"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠ɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-자꾸",
      "targetTokens": [
        "자꾸"
      ],
      "counts": {
        "phrase": 127
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "왜"
            ],
            "count": 5
          },
          {
            "tokens": [
              "사람이"
            ],
            "count": 4
          },
          {
            "tokens": [
              "생각이"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "꿈에"
            ],
            "count": 5
          },
          {
            "tokens": [
              "생각나"
            ],
            "count": 4
          },
          {
            "tokens": [
              "나한테"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠k͈u"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-자신",
      "targetTokens": [
        "자신"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "않을"
            ],
            "count": 4
          },
          {
            "tokens": [
              "할"
            ],
            "count": 2
          },
          {
            "tokens": [
              "후회안할"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "있나요"
            ],
            "count": 3
          },
          {
            "tokens": [
              "있다면"
            ],
            "count": 3
          },
          {
            "tokens": [
              "난"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠ɕʰin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-자신감",
      "targetTokens": [
        "자신감"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "꺽는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "업되는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "있게"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠ɕʰinɡa̠m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-자존감",
      "targetTokens": [
        "자존감"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같아"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내"
            ],
            "count": 1
          },
          {
            "tokens": [
              "함반대적으론"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "높고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "떨어져"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어떻게"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠d͡ʑo̞nɡa̠m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-자주",
      "targetTokens": [
        "자주"
      ],
      "counts": {
        "phrase": 24
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "더"
            ],
            "count": 2
          },
          {
            "tokens": [
              "연락이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "꿈을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "꾸는데"
            ],
            "count": 2
          },
          {
            "tokens": [
              "마셔야지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠d͡ʑu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-자체",
      "targetTokens": [
        "자체"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "국밥"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그"
            ],
            "count": 1
          },
          {
            "tokens": [
              "범주"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "산소"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠t͡ɕʰe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-자치법규에",
      "targetTokens": [
        "자치법규에"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "법이나"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "위배되는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-작은",
      "targetTokens": [
        "작은"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "키"
            ],
            "count": 2
          },
          {
            "tokens": [
              "남자친구가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "얼굴"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "거"
            ],
            "count": 2
          },
          {
            "tokens": [
              "일부터"
            ],
            "count": 2
          },
          {
            "tokens": [
              "것"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠ɡɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-잘못",
      "targetTokens": [
        "잘못"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "무리에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뭘"
            ],
            "count": 1
          },
          {
            "tokens": [
              "자기"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "골랐나봐"
            ],
            "count": 2
          },
          {
            "tokens": [
              "국회의원들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "낀"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠ɭmo̞t̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-잠깐",
      "targetTokens": [
        "잠깐"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "낮잠을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "앞에서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "여행만"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "눈을"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고독한"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠mk͈a̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-잠시",
      "targetTokens": [
        "잠시"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "곁에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때까지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생각을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "쉬어도"
            ],
            "count": 3
          },
          {
            "tokens": [
              "눈을"
            ],
            "count": 2
          },
          {
            "tokens": [
              "거리를"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈt͡ɕa̠ːmɕʰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-장난",
      "targetTokens": [
        "장난"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가스비"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기복"
            ],
            "count": 1
          },
          {
            "tokens": [
              "냉방비"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "아님"
            ],
            "count": 3
          },
          {
            "tokens": [
              "잘"
            ],
            "count": 2
          },
          {
            "tokens": [
              "아니겠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕa̠ŋna̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-재미",
      "targetTokens": [
        "재미"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "무슨"
            ],
            "count": 1
          },
          {
            "tokens": [
              "영화가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "영화봤는데"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "없어"
            ],
            "count": 4
          },
          {
            "tokens": [
              "없거든"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕɛ̝mi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-재밌다",
      "targetTokens": [
        "재밌다"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "게임인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보드게임"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "님"
            ],
            "count": 1
          },
          {
            "tokens": [
              "크크크크크크크크크크크크크크크크크크크"
            ],
            "count": 1
          },
          {
            "tokens": [
              "크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크크"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕɛ̝mit̚t͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-재회",
      "targetTokens": [
        "재회"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그리고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끝에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다시"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "후"
            ],
            "count": 4
          },
          {
            "tokens": [
              "그리고"
            ],
            "count": 3
          },
          {
            "tokens": [
              "가능성이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕɛ̝ɦø̞",
          "t͡ɕɛ̝βwe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-저거",
      "targetTokens": [
        "저거"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "귀신짤"
            ],
            "count": 1
          },
          {
            "tokens": [
              "부모세대들은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "임"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "곱절로"
            ],
            "count": 1
          },
          {
            "tokens": [
              "공안에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "구미"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ɡʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-저기",
      "targetTokens": [
        "저기"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "경우현"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생김"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어디요"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "경산도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "경우"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고양시요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ɡi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-저녁",
      "targetTokens": [
        "저녁"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "평일"
            ],
            "count": 2
          },
          {
            "tokens": [
              "오늘"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "메뉴"
            ],
            "count": 3
          },
          {
            "tokens": [
              "데이트"
            ],
            "count": 2
          },
          {
            "tokens": [
              "뭐"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ɲjʌ̹k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-저런",
      "targetTokens": [
        "저런"
      ],
      "counts": {
        "phrase": 15
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "되니"
            ],
            "count": 1
          },
          {
            "tokens": [
              "몰랐지"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "몸"
            ],
            "count": 2
          },
          {
            "tokens": [
              "외모"
            ],
            "count": 2
          },
          {
            "tokens": [
              "물"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ɾʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-저렇게",
      "targetTokens": [
        "저렇게"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "갈아넣다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "갑자기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "난"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "개씹"
            ],
            "count": 1
          },
          {
            "tokens": [
              "까지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "되는거"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ɾʌ̹kʰe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-적금",
      "targetTokens": [
        "적금"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "더"
            ],
            "count": 1
          },
          {
            "tokens": [
              "들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "들까"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹k̚k͈ɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-적당히",
      "targetTokens": [
        "적당히"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거짓말"
            ],
            "count": 1
          },
          {
            "tokens": [
              "술은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "술을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "차면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "하세요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "드세요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹k̚t͈a̠ŋʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-적어도",
      "targetTokens": [
        "적어도"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "액수가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "필요한데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "필요함"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "미련"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미련은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "미리"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈt͡ɕɘːɡʌ̹do̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-적은",
      "targetTokens": [
        "적은"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "말수"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이런"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "남자인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없었다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ɡɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-전공",
      "targetTokens": [
        "전공"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "미술사"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "수업"
            ],
            "count": 2
          },
          {
            "tokens": [
              "못"
            ],
            "count": 1
          },
          {
            "tokens": [
              "살려서"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹nɡo̞ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-전라도",
      "targetTokens": [
        "전라도"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "계층"
            ],
            "count": 1
          },
          {
            "tokens": [
              "니가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "간첩"
            ],
            "count": 1
          },
          {
            "tokens": [
              "괘씸한게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "돈"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ɭɭa̠do̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-전부",
      "targetTokens": [
        "전부"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "개"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많아보이지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말고는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가시밭길"
            ],
            "count": 1
          },
          {
            "tokens": [
              "공동명의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "극호다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹nbu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-전혀",
      "targetTokens": [
        "전혀"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "관심이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그것은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람들"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "문제되지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "식상하지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹nʝjʌ̹"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-전화",
      "targetTokens": [
        "전화"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "스팸"
            ],
            "count": 2
          },
          {
            "tokens": [
              "또"
            ],
            "count": 1
          },
          {
            "tokens": [
              "못한"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "안"
            ],
            "count": 3
          },
          {
            "tokens": [
              "걸어도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끊어버리세요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹nβwa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-전환",
      "targetTokens": [
        "전환"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "기분"
            ],
            "count": 3
          },
          {
            "tokens": [
              "기분을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "적자"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "해보세요"
            ],
            "count": 3
          },
          {
            "tokens": [
              "하고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹nβwa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-절대",
      "targetTokens": [
        "절대"
      ],
      "counts": {
        "phrase": 21
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그건"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남들한텐"
            ],
            "count": 1
          },
          {
            "tokens": [
              "당신은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "안"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가지마라"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그렇지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ɭdɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-젊은",
      "targetTokens": [
        "젊은"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "되어가다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보수"
            ],
            "count": 1
          },
          {
            "tokens": [
              "숙지한"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "세대"
            ],
            "count": 2
          },
          {
            "tokens": [
              "감각"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개발자들이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ɭmɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-점심",
      "targetTokens": [
        "점심"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다같이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "오늘"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "메뉴"
            ],
            "count": 2
          },
          {
            "tokens": [
              "도시락"
            ],
            "count": 1
          },
          {
            "tokens": [
              "때"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹mɕʰim"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-점점",
      "targetTokens": [
        "점점"
      ],
      "counts": {
        "phrase": 31
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "감흥이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "경쟁이"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "더"
            ],
            "count": 2
          },
          {
            "tokens": [
              "심해지는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "괜찮아"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹md͡ʑʌ̹m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-정도",
      "targetTokens": [
        "정도"
      ],
      "counts": {
        "phrase": 20
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "어느"
            ],
            "count": 3
          },
          {
            "tokens": [
              "저"
            ],
            "count": 2
          },
          {
            "tokens": [
              "개월"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "되었네"
            ],
            "count": 2
          },
          {
            "tokens": [
              "걱정"
            ],
            "count": 1
          },
          {
            "tokens": [
              "겠구만"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ŋdo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-정리",
      "targetTokens": [
        "정리"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "생각할수록"
            ],
            "count": 2
          },
          {
            "tokens": [
              "강제"
            ],
            "count": 1
          },
          {
            "tokens": [
              "깔끔히"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "되는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "좀"
            ],
            "count": 2
          },
          {
            "tokens": [
              "당한"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ŋni"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-정말",
      "targetTokens": [
        "정말"
      ],
      "counts": {
        "phrase": 145
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이제"
            ],
            "count": 6
          },
          {
            "tokens": [
              "그렇다면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "당신은"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "너무"
            ],
            "count": 5
          },
          {
            "tokens": [
              "힘드네"
            ],
            "count": 4
          },
          {
            "tokens": [
              "사랑하는"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ŋma̠ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-정말로",
      "targetTokens": [
        "정말로"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "신청했더니"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어제"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "끝났네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "완전히"
            ],
            "count": 1
          },
          {
            "tokens": [
              "왔네"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ŋma̠ɭɭo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-정신",
      "targetTokens": [
        "정신"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "도전"
            ],
            "count": 1
          },
          {
            "tokens": [
              "정신차리자"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "차리세요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "노동을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마음에"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ŋɕʰin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-정의",
      "targetTokens": [
        "정의"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "공식처럼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "관계를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사랑의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "내리기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내릴"
            ],
            "count": 1
          },
          {
            "tokens": [
              "라는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ŋɰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-정치",
      "targetTokens": [
        "정치"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "기득권층"
            ],
            "count": 1
          },
          {
            "tokens": [
              "데이터"
            ],
            "count": 1
          },
          {
            "tokens": [
              "정부"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "경제"
            ],
            "count": 1
          },
          {
            "tokens": [
              "국가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람들"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʌ̹ŋt͡ɕʰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-제가",
      "targetTokens": [
        "제가"
      ],
      "counts": {
        "phrase": 73
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "알면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "정말"
            ],
            "count": 2
          },
          {
            "tokens": [
              "결국"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "들어드릴게요"
            ],
            "count": 3
          },
          {
            "tokens": [
              "먼저"
            ],
            "count": 3
          },
          {
            "tokens": [
              "그녀를"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕe̞ɡa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-제대로",
      "targetTokens": [
        "제대로"
      ],
      "counts": {
        "phrase": 19
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그리고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "당황해서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뒷통수"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "된"
            ],
            "count": 5
          },
          {
            "tokens": [
              "눈을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "맞음"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕe̞dɛ̝ɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-제명",
      "targetTokens": [
        "제명"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕe̞mjʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-제명된",
      "targetTokens": [
        "제명된"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "징계로"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사람은"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-164",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-제명될",
      "targetTokens": [
        "제명될"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "따라"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "때"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko",
        "lemma": "제명되다",
        "lemmaIpa": [
          "t͡ɕe̞mjʌ̹ŋdø̞da̠",
          "t͡ɕe̞mjʌ̹ŋdwe̞da̠"
        ]
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-제명이",
      "targetTokens": [
        "제명이"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "의결되지"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-제발",
      "targetTokens": [
        "제발"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나오지마"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받아들여"
            ],
            "count": 1
          },
          {
            "tokens": [
              "와줘라"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좀"
            ],
            "count": 3
          },
          {
            "tokens": [
              "그래줘"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그만"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕe̞ba̠ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-제일",
      "targetTokens": [
        "제일"
      ],
      "counts": {
        "phrase": 36
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "세상에서"
            ],
            "count": 5
          },
          {
            "tokens": [
              "그게"
            ],
            "count": 3
          },
          {
            "tokens": [
              "게"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "고민이죠"
            ],
            "count": 1
          },
          {
            "tokens": [
              "귀엽죠"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나빠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕe̞iɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-제주도",
      "targetTokens": [
        "제주도"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "가고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "놀러"
            ],
            "count": 1
          },
          {
            "tokens": [
              "바닷가"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕe̞d͡ʑudo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-조금",
      "targetTokens": [
        "조금"
      ],
      "counts": {
        "phrase": 28
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "때까지"
            ],
            "count": 2
          },
          {
            "tokens": [
              "걷다보면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그렇지만"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "더"
            ],
            "count": 4
          },
          {
            "tokens": [
              "기다려주세요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "넘었어"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞ɡɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-조금씩",
      "targetTokens": [
        "조금씩"
      ],
      "counts": {
        "phrase": 29
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이젠"
            ],
            "count": 2
          },
          {
            "tokens": [
              "기대를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "느낀다면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "더"
            ],
            "count": 2
          },
          {
            "tokens": [
              "변화시켜봐요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "해보세요"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞ɡɯmɕ͈ik̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-조언",
      "targetTokens": [
        "조언"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "방법"
            ],
            "count": 3
          },
          {
            "tokens": [
              "답답해"
            ],
            "count": 1
          },
          {
            "tokens": [
              "답변"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좀"
            ],
            "count": 9
          },
          {
            "tokens": [
              "부탁드려"
            ],
            "count": 1
          },
          {
            "tokens": [
              "부탁드립니다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞ʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-조카",
      "targetTokens": [
        "조카"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다컷으니"
            ],
            "count": 9
          }
        ],
        "right": [
          {
            "tokens": [
              "주렴"
            ],
            "count": 9
          },
          {
            "tokens": [
              "선물"
            ],
            "count": 2
          },
          {
            "tokens": [
              "입학"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞kʰa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-존재",
      "targetTokens": [
        "존재"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나약한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "당신"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "영속성"
            ],
            "count": 1
          },
          {
            "tokens": [
              "자체가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "자체로"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞nd͡ʑɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-졸업",
      "targetTokens": [
        "졸업"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "인연이라면"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사진"
            ],
            "count": 2
          },
          {
            "tokens": [
              "선물"
            ],
            "count": 2
          },
          {
            "tokens": [
              "축하해요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞ɾʌ̹p̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-종교",
      "targetTokens": [
        "종교"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남자친구랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "무신론자라도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "믿"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "문제가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그리고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "냐"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞ŋɡjo"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-종교가",
      "targetTokens": [
        "종교가"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남자친구랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람이랑"
            ],
            "count": 1
          },
          {
            "tokens": [
              "여자친구랑"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "달라"
            ],
            "count": 3
          },
          {
            "tokens": [
              "다른"
            ],
            "count": 2
          },
          {
            "tokens": [
              "다른데"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞ŋɡjoɡa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-종류는",
      "targetTokens": [
        "종류는"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "징계의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다음과"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-종류를",
      "targetTokens": [
        "종류를"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "징계의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "의결할"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-종일",
      "targetTokens": [
        "종일"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "하루"
            ],
            "count": 7
          }
        ],
        "right": [
          {
            "tokens": [
              "같이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "밀린"
            ],
            "count": 1
          },
          {
            "tokens": [
              "바빠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞ŋiɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-좋다",
      "targetTokens": [
        "좋다"
      ],
      "counts": {
        "phrase": 27
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "보기"
            ],
            "count": 2
          },
          {
            "tokens": [
              "있으니까"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "건축가들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "싶었는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "역시"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ˈt͡ɕo̞ːtʰa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-좋아",
      "targetTokens": [
        "좋아"
      ],
      "counts": {
        "phrase": 82
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "안"
            ],
            "count": 13
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 7
          },
          {
            "tokens": [
              "남자가"
            ],
            "count": 5
          }
        ],
        "right": [
          {
            "tokens": [
              "하는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "보여요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보이네요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-좋아하다",
      "targetTokens": [
        "좋아하다"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "귀엽다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너만화"
            ],
            "count": 1
          },
          {
            "tokens": [
              "양놈들"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "더"
            ],
            "count": 1
          },
          {
            "tokens": [
              "말"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생기다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞a̠ɦa̠da̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-좋은",
      "targetTokens": [
        "좋은"
      ],
      "counts": {
        "phrase": 236
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "더"
            ],
            "count": 19
          },
          {
            "tokens": [
              "안"
            ],
            "count": 11
          },
          {
            "tokens": [
              "딱"
            ],
            "count": 4
          }
        ],
        "right": [
          {
            "tokens": [
              "사람"
            ],
            "count": 25
          },
          {
            "tokens": [
              "거예요"
            ],
            "count": 4
          },
          {
            "tokens": [
              "것"
            ],
            "count": 4
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞ɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-좋음",
      "targetTokens": [
        "좋음"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "뭐가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가는게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "개딱"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "경우현"
            ],
            "count": 1
          },
          {
            "tokens": [
              "꼭"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시민의식"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕo̞ɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-죄다",
      "targetTokens": [
        "죄다"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "보면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뿌렸는지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "병신들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "의심해봐야"
            ],
            "count": 1
          },
          {
            "tokens": [
              "입"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕø̞da̠",
          "t͡ɕwe̞da̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-주르륵",
      "targetTokens": [
        "주르륵"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "섥혀"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "올라왔고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕuɾɯɾɯk̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [
        {
          "heardTokens": [
            "주르르륵"
          ],
          "count": 1,
          "sourceId": "ugtphon-ko"
        }
      ],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-주말",
      "targetTokens": [
        "주말"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "또"
            ],
            "count": 1
          },
          {
            "tokens": [
              "무서운"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그녀에게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "더럽게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보내실"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕuma̠ɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-주변",
      "targetTokens": [
        "주변"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "감정을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사람들한테"
            ],
            "count": 2
          },
          {
            "tokens": [
              "사람들에게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람에게"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕubjʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-준비",
      "targetTokens": [
        "준비"
      ],
      "counts": {
        "phrase": 25
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이별"
            ],
            "count": 4
          },
          {
            "tokens": [
              "면접"
            ],
            "count": 2
          },
          {
            "tokens": [
              "새학기"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "중"
            ],
            "count": 2
          },
          {
            "tokens": [
              "힘들어"
            ],
            "count": 2
          },
          {
            "tokens": [
              "기간이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕunbi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-중국",
      "targetTokens": [
        "중국"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "국가들이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그리고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "경상도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "공산당"
            ],
            "count": 1
          },
          {
            "tokens": [
              "국제"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕuŋɡuk̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-중인",
      "targetTokens": [
        "중인"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "짝사랑"
            ],
            "count": 3
          },
          {
            "tokens": [
              "연애"
            ],
            "count": 2
          },
          {
            "tokens": [
              "준비"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "나"
            ],
            "count": 2
          },
          {
            "tokens": [
              "걸"
            ],
            "count": 1
          },
          {
            "tokens": [
              "걸까"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕuŋin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-즐거운",
      "targetTokens": [
        "즐거운"
      ],
      "counts": {
        "phrase": 14
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "모처럼만에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "오늘도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "진정으로"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "시간"
            ],
            "count": 2
          },
          {
            "tokens": [
              "게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "날이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕɯɭɡʌ̹un"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-지가",
      "targetTokens": [
        "지가"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "결국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그냥"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나왔노"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "남의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뭔"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕiɡa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-지갑",
      "targetTokens": [
        "지갑"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "먹고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "취해서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "잃어버렸어"
            ],
            "count": 2
          },
          {
            "tokens": [
              "까먹었다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "바꿀까"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕiɡa̠p̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-지금",
      "targetTokens": [
        "지금"
      ],
      "counts": {
        "phrase": 71
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "것보다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그냥"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "무슨"
            ],
            "count": 3
          },
          {
            "tokens": [
              "이"
            ],
            "count": 3
          },
          {
            "tokens": [
              "나오라고"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕiɡɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-지난",
      "targetTokens": [
        "지난"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "년이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "일주일이나"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "갑작스러운"
            ],
            "count": 1
          },
          {
            "tokens": [
              "거예요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "계절"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕina̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-지도",
      "targetTokens": [
        "지도"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "법알"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아닐"
            ],
            "count": 1
          },
          {
            "tokens": [
              "애정표현일"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "몰라요"
            ],
            "count": 4
          },
          {
            "tokens": [
              "못"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어플을"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕido̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-지방의회는",
      "targetTokens": [
        "지방의회는"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "지방의회의원이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-지방의회의원이",
      "targetTokens": [
        "지방의회의원이"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "지방의회는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-지역",
      "targetTokens": [
        "지역"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "경남"
            ],
            "count": 1
          },
          {
            "tokens": [
              "머지않아"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다른"
            ],
            "count": 1
          },
          {
            "tokens": [
              "반경"
            ],
            "count": 1
          },
          {
            "tokens": [
              "에서"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕijʌ̹k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-지지",
      "targetTokens": [
        "지지"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다시"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만"
            ],
            "count": 1
          },
          {
            "tokens": [
              "윤석열"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "않겠다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "않네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "않은"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕid͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-직장",
      "targetTokens": [
        "직장"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남자들"
            ],
            "count": 1
          },
          {
            "tokens": [
              "병신"
            ],
            "count": 1
          },
          {
            "tokens": [
              "여자들은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기피"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내에"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕik̚t͡ɕ͈a̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-직접",
      "targetTokens": [
        "직접"
      ],
      "counts": {
        "phrase": 36
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "하고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그건"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그분에게"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "물어보는"
            ],
            "count": 6
          },
          {
            "tokens": [
              "물어보는게"
            ],
            "count": 3
          },
          {
            "tokens": [
              "물어보세요"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕik̚t͡ɕ͈ʌ̹p̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-진짜",
      "targetTokens": [
        "진짜"
      ],
      "counts": {
        "phrase": 186
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "와"
            ],
            "count": 4
          },
          {
            "tokens": [
              "이제"
            ],
            "count": 3
          },
          {
            "tokens": [
              "이젠"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "존나"
            ],
            "count": 5
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "싫어"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕint͡ɕ͈a̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-집들이",
      "targetTokens": [
        "집들이"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "친구들이랑"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "선물"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "누구"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕip̚t͈ɯɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-집안일",
      "targetTokens": [
        "집안일"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남편이"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나보다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "일반적인"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "안"
            ],
            "count": 2
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          },
          {
            "tokens": [
              "더"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕiba̠niɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-징계로",
      "targetTokens": [
        "징계로"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "제명된"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-164",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-징계에",
      "targetTokens": [
        "징계에"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "따라"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-징계의",
      "targetTokens": [
        "징계의"
      ],
      "counts": {
        "phrase": 3
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다른"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "사유"
            ],
            "count": 1
          },
          {
            "tokens": [
              "종류는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "종류를"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "assembly-163",
          "count": 2
        },
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-징계할",
      "targetTokens": [
        "징계할"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "의결로써"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "수"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-짧은",
      "targetTokens": [
        "짧은"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "개월간의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "싶은데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "썸은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "연애만"
            ],
            "count": 2
          },
          {
            "tokens": [
              "게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사랑"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕ͈a̠ɭbɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-짱깨",
      "targetTokens": [
        "짱깨"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "딱"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "순혈"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "간첩"
            ],
            "count": 2
          },
          {
            "tokens": [
              "북괴화되는거야"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안좋은"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕ͈a̠ŋk͈ɛ̝"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-쯧쯧",
      "targetTokens": [
        "쯧쯧"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "새끼들아"
            ],
            "count": 2
          },
          {
            "tokens": [
              "베꼈네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "잘당할듯"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "경상도라서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뭔데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "버리라고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕ͈ɯt̚t͡ɕ͈ɯt̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-차단",
      "targetTokens": [
        "차단"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그리고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "카톡"
            ],
            "count": 1
          },
          {
            "tokens": [
              "힘드네"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "당함"
            ],
            "count": 1
          },
          {
            "tokens": [
              "시키세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어플"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰa̠da̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-차라리",
      "targetTokens": [
        "차라리"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "것보다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그럴봐"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보지말걸"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "잘"
            ],
            "count": 2
          },
          {
            "tokens": [
              "꿈이었음"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끊어버리는게"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰa̠ɾa̠ɾi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-차분히",
      "targetTokens": [
        "차분히"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "일을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "일인지"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "생각해보세요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "생각해봐요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "생각해"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰa̠bunʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-참고",
      "targetTokens": [
        "참고"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "조금만"
            ],
            "count": 2
          },
          {
            "tokens": [
              "못"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "견뎌보세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "계속"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기다려"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰa̠mɡo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-처럼",
      "targetTokens": [
        "처럼"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "것"
            ],
            "count": 2
          },
          {
            "tokens": [
              "교수님"
            ],
            "count": 1
          },
          {
            "tokens": [
              "낙서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그냥"
            ],
            "count": 1
          },
          {
            "tokens": [
              "또"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마음도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰʌ̹ɾʌ̹m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-처음",
      "targetTokens": [
        "처음"
      ],
      "counts": {
        "phrase": 19
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "단둘이는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "스키"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "보는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나올때"
            ],
            "count": 1
          },
          {
            "tokens": [
              "느끼는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰʌ̹ɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-천천히",
      "targetTokens": [
        "천천히"
      ],
      "counts": {
        "phrase": 28
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "근데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기다리다가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마음을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "마음을"
            ],
            "count": 2
          },
          {
            "tokens": [
              "보내주세요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "고쳐나가봐요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰʌ̹nt͡ɕʰʌ̹nʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-철근",
      "targetTokens": [
        "철근"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "건물에"
            ],
            "count": 2
          },
          {
            "tokens": [
              "더니"
            ],
            "count": 1
          },
          {
            "tokens": [
              "중간"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "콘크리트"
            ],
            "count": 2
          },
          {
            "tokens": [
              "누락"
            ],
            "count": 1
          },
          {
            "tokens": [
              "빼먹"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰʌ̹ɭɡɯn"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-첫사랑",
      "targetTokens": [
        "첫사랑"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "길에서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대학교에서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "못"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다시"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰʌ̹t̚s͈a̠ɾa̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-초콜릿",
      "targetTokens": [
        "초콜릿"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "때"
            ],
            "count": 1
          },
          {
            "tokens": [
              "발렌타인데이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "썸남"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "만들어서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "비싸"
            ],
            "count": 1
          },
          {
            "tokens": [
              "선물하면"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰo̞kʰo̞ɭʎit̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-최고",
      "targetTokens": [
        "최고"
      ],
      "counts": {
        "phrase": 12
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "건강이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "번"
            ],
            "count": 1
          },
          {
            "tokens": [
              "보테배"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "몸무게"
            ],
            "count": 2
          },
          {
            "tokens": [
              "것"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰø̞ɡo̞",
          "t͡ɕʰwe̞ɡo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-최대한",
      "targetTokens": [
        "최대한"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없지만"
            ],
            "count": 1
          },
          {
            "tokens": [
              "의석"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "객관"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "빨리"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰø̞dɛ̝ɦa̠n",
          "t͡ɕʰwe̞dɛ̝ɦa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-최소",
      "targetTokens": [
        "최소"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람"
            ],
            "count": 1
          },
          {
            "tokens": [
              "월"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이사람"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "썸인"
            ],
            "count": 1
          },
          {
            "tokens": [
              "의대"
            ],
            "count": 1
          },
          {
            "tokens": [
              "천재"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰø̞sʰo̞",
          "t͡ɕʰwe̞sʰo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-추억",
      "targetTokens": [
        "추억"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "대한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "소중한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "일상의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "돋네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만들고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰuʌ̹k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-추천",
      "targetTokens": [
        "추천"
      ],
      "counts": {
        "phrase": 22
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "선물"
            ],
            "count": 4
          },
          {
            "tokens": [
              "곳"
            ],
            "count": 1
          },
          {
            "tokens": [
              "놀꺼"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좀"
            ],
            "count": 7
          },
          {
            "tokens": [
              "메뉴"
            ],
            "count": 1
          },
          {
            "tokens": [
              "브랜드가"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰut͡ɕʰʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-축구",
      "targetTokens": [
        "축구"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "파비앙"
            ],
            "count": 1
          },
          {
            "tokens": [
              "혼자"
            ],
            "count": 1
          },
          {
            "tokens": [
              "혼자서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "볼때는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가야"
            ],
            "count": 1
          },
          {
            "tokens": [
              "동영상"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰuk̚k͈u"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-출신",
      "targetTokens": [
        "출신"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "인천"
            ],
            "count": 2
          },
          {
            "tokens": [
              "독립군"
            ],
            "count": 1
          },
          {
            "tokens": [
              "인민"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "내연녀"
            ],
            "count": 1
          },
          {
            "tokens": [
              "믿고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이네"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰuɭɕʰin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-충분히",
      "targetTokens": [
        "충분히"
      ],
      "counts": {
        "phrase": 38
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "지금도"
            ],
            "count": 2
          },
          {
            "tokens": [
              "넌"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다닐만한게"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그럴"
            ],
            "count": 2
          },
          {
            "tokens": [
              "극복할"
            ],
            "count": 2
          },
          {
            "tokens": [
              "슬퍼하고"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰuŋbunʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-취미",
      "targetTokens": [
        "취미"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그래도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "새로운"
            ],
            "count": 1
          },
          {
            "tokens": [
              "있는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "생활"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생활도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생활을"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰɥimi",
          "t͡ɕʰymi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-취업",
      "targetTokens": [
        "취업"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "이제"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "준비"
            ],
            "count": 2
          },
          {
            "tokens": [
              "못하는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "하셔야죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰɥiʌ̹p̚",
          "t͡ɕʰyʌ̹p̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-치과",
      "targetTokens": [
        "치과"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "챙겨드시거나"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가면"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가보세요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가야"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰiɡwa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-친구",
      "targetTokens": [
        "친구"
      ],
      "counts": {
        "phrase": 39
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그런"
            ],
            "count": 2
          },
          {
            "tokens": [
              "진짜"
            ],
            "count": 2
          },
          {
            "tokens": [
              "집에"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "같은"
            ],
            "count": 3
          },
          {
            "tokens": [
              "몇"
            ],
            "count": 2
          },
          {
            "tokens": [
              "사귀고"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "t͡ɕʰinɡu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-카드",
      "targetTokens": [
        "카드"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "먹고"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "다"
            ],
            "count": 2
          },
          {
            "tokens": [
              "긁었어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kʰa̠dɯ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-카페",
      "targetTokens": [
        "카페"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "스터디"
            ],
            "count": 2
          },
          {
            "tokens": [
              "마셔서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "예쁜"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가서"
            ],
            "count": 2
          },
          {
            "tokens": [
              "대신에"
            ],
            "count": 1
          },
          {
            "tokens": [
              "알바"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kʰa̠pʰe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-커피",
      "targetTokens": [
        "커피"
      ],
      "counts": {
        "phrase": 18
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "달콤한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이따"
            ],
            "count": 1
          },
          {
            "tokens": [
              "진한"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좀"
            ],
            "count": 2
          },
          {
            "tokens": [
              "한"
            ],
            "count": 2
          },
          {
            "tokens": [
              "한잔"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kʰʌ̹pʰi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-크리스마스",
      "targetTokens": [
        "크리스마스"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "내일이면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "메리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "썸남한테"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "선물"
            ],
            "count": 2
          },
          {
            "tokens": [
              "다음날"
            ],
            "count": 1
          },
          {
            "tokens": [
              "선물할건데"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "kxɯɾisʰɯma̠sʰɯ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-특히",
      "targetTokens": [
        "특히"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "경상도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "굥산당"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그런거임"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "검찰출신"
            ],
            "count": 1
          },
          {
            "tokens": [
              "국자남"
            ],
            "count": 1
          },
          {
            "tokens": [
              "금발"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "tʰɯkçi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-파도",
      "targetTokens": [
        "파도"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "에"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "타고"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "엄청나다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʰa̠do̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-파이팅",
      "targetTokens": [
        "파이팅"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다이어트"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대한민국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "멋있게"
            ],
            "count": 1
          }
        ],
        "right": []
      },
      "pronunciations": {
        "ipa": [
          "pʰa̠itʰiŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-편지",
      "targetTokens": [
        "편지"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "쓰는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "준"
            ],
            "count": 2
          },
          {
            "tokens": [
              "그리워서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "못"
            ],
            "count": 2
          },
          {
            "tokens": [
              "썼어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "줘도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʰjʌ̹nd͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-평생",
      "targetTokens": [
        "평생"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "관점"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아마"
            ],
            "count": 1
          },
          {
            "tokens": [
              "애새끼도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "같이갈"
            ],
            "count": 1
          },
          {
            "tokens": [
              "내꺼일거"
            ],
            "count": 1
          },
          {
            "tokens": [
              "만"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʰjʌ̹ŋsʰɛ̝ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-표정",
      "targetTokens": [
        "표정"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "앞에서"
            ],
            "count": 3
          },
          {
            "tokens": [
              "장도연"
            ],
            "count": 1
          },
          {
            "tokens": [
              "짝남"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "관리가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "관리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안좋아서"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʰjod͡ʑʌ̹ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-푼",
      "targetTokens": [
        "푼"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "몇"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "더"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʰun"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [
        {
          "heardTokens": [
            "분"
          ],
          "count": 1,
          "speakers": 1,
          "utterances": 1,
          "sourceId": "zeroth-small",
          "modelId": "Systran/faster-whisper-small",
          "revision": "536b0662742c02347bc0e980a01041f333bce120"
        }
      ],
      "origin": "observed-asr"
    },
    {
      "entryId": "corpus-프로",
      "targetTokens": [
        "프로"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "시발"
            ],
            "count": 1
          },
          {
            "tokens": [
              "전국민"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "거든"
            ],
            "count": 1
          },
          {
            "tokens": [
              "노예"
            ],
            "count": 1
          },
          {
            "tokens": [
              "애들"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʰɯɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-피부",
      "targetTokens": [
        "피부"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "구릿빛"
            ],
            "count": 1
          },
          {
            "tokens": [
              "여드름"
            ],
            "count": 1
          },
          {
            "tokens": [
              "여자들"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "관리"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뽀얗고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생각하셔야죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʰibu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-필름",
      "targetTokens": [
        "필름"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "먹고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "술먹고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "끊겼어"
            ],
            "count": 2
          },
          {
            "tokens": [
              "끊겼었네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "끊기는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʰiɭɭɯm"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-필요",
      "targetTokens": [
        "필요"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "걱정할"
            ],
            "count": 2
          },
          {
            "tokens": [
              "거라면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그럴"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "없어요"
            ],
            "count": 7
          },
          {
            "tokens": [
              "없는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없죠"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "pʰiɾjo"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-하게",
      "targetTokens": [
        "하게"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "거짓말"
            ],
            "count": 1
          },
          {
            "tokens": [
              "거짓말을"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생각을"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "되네"
            ],
            "count": 2
          },
          {
            "tokens": [
              "돼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "돼요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠ɡe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-하고",
      "targetTokens": [
        "하고"
      ],
      "counts": {
        "phrase": 135
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "잘"
            ],
            "count": 7
          },
          {
            "tokens": [
              "좀"
            ],
            "count": 6
          },
          {
            "tokens": [
              "사랑"
            ],
            "count": 5
          }
        ],
        "right": [
          {
            "tokens": [
              "싶어"
            ],
            "count": 23
          },
          {
            "tokens": [
              "싶은"
            ],
            "count": 13
          },
          {
            "tokens": [
              "싶다"
            ],
            "count": 9
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠ɡo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-하나",
      "targetTokens": [
        "하나"
      ],
      "counts": {
        "phrase": 49
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "해야"
            ],
            "count": 4
          },
          {
            "tokens": [
              "가야"
            ],
            "count": 2
          },
          {
            "tokens": [
              "뭐"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "더"
            ],
            "count": 2
          },
          {
            "tokens": [
              "건너면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그려주는"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠na̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-하늘",
      "targetTokens": [
        "하늘"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "여자력"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "아래"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "날"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠nɯɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-하다",
      "targetTokens": [
        "하다"
      ],
      "counts": {
        "phrase": 21
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "생각"
            ],
            "count": 3
          },
          {
            "tokens": [
              "감시"
            ],
            "count": 1
          },
          {
            "tokens": [
              "당대표"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "개"
            ],
            "count": 1
          },
          {
            "tokens": [
              "걸렸어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "결국"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠da̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-하루",
      "targetTokens": [
        "하루"
      ],
      "counts": {
        "phrase": 32
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "없는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "힘든"
            ],
            "count": 2
          },
          {
            "tokens": [
              "겨우"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "종일"
            ],
            "count": 7
          },
          {
            "tokens": [
              "보내세요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "하루를"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠ɾu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-하루하루",
      "targetTokens": [
        "하루하루"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "진짜"
            ],
            "count": 1
          },
          {
            "tokens": [
              "힘들어도"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "너무"
            ],
            "count": 2
          },
          {
            "tokens": [
              "견뎌봐요"
            ],
            "count": 1
          },
          {
            "tokens": [
              "늙어가"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠ɾuɦa̠ɾu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-하면",
      "targetTokens": [
        "하면"
      ],
      "counts": {
        "phrase": 69
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "어떻게"
            ],
            "count": 9
          },
          {
            "tokens": [
              "안"
            ],
            "count": 5
          },
          {
            "tokens": [
              "만나기만"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "돼요"
            ],
            "count": 4
          },
          {
            "tokens": [
              "좋을까"
            ],
            "count": 3
          },
          {
            "tokens": [
              "더"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-하지",
      "targetTokens": [
        "하지"
      ],
      "counts": {
        "phrase": 67
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "어떻게"
            ],
            "count": 6
          },
          {
            "tokens": [
              "연락"
            ],
            "count": 4
          },
          {
            "tokens": [
              "생각"
            ],
            "count": 3
          }
        ],
        "right": [
          {
            "tokens": [
              "마세요"
            ],
            "count": 9
          },
          {
            "tokens": [
              "말고"
            ],
            "count": 7
          },
          {
            "tokens": [
              "말아요"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠d͡ʑi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-하지만",
      "targetTokens": [
        "하지만"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "능력이긴"
            ],
            "count": 1
          },
          {
            "tokens": [
              "됨"
            ],
            "count": 1
          },
          {
            "tokens": [
              "쓰이긴"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "크크"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가난한"
            ],
            "count": 1
          },
          {
            "tokens": [
              "기다렸어"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠d͡ʑima̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-학교",
      "targetTokens": [
        "학교"
      ],
      "counts": {
        "phrase": 21
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그냥"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "느낌"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다닐"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "가기"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠k̚k͈jo"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-학원",
      "targetTokens": [
        "학원"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "배울려면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "중국어"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "다녀야"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "다른반에"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠ɡwʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-한국",
      "targetTokens": [
        "한국"
      ],
      "counts": {
        "phrase": 16
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "고객"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그렇게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "난"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "에서"
            ],
            "count": 2
          },
          {
            "tokens": [
              "만큼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "베꼈네"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠nɡuk̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-한국인",
      "targetTokens": [
        "한국인"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "니새끼"
            ],
            "count": 1
          },
          {
            "tokens": [
              "반일선동하다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "빕니다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "격투기"
            ],
            "count": 1
          },
          {
            "tokens": [
              "당했어도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "대접해줌"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠nɡuɡin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-한동안",
      "targetTokens": [
        "한동안"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "그럴"
            ],
            "count": 1
          },
          {
            "tokens": [
              "많이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "받아들이기"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠ndo̞ŋa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-한번",
      "targetTokens": [
        "한번"
      ],
      "counts": {
        "phrase": 22
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "다시"
            ],
            "count": 3
          },
          {
            "tokens": [
              "고추"
            ],
            "count": 1
          },
          {
            "tokens": [
              "마침표"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "봐봐요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "깨달았습니다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "들어줄"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠nbʌ̹n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-한잔",
      "targetTokens": [
        "한잔"
      ],
      "counts": {
        "phrase": 9
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "술"
            ],
            "count": 2
          },
          {
            "tokens": [
              "커피"
            ],
            "count": 2
          },
          {
            "tokens": [
              "물"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "해요"
            ],
            "count": 2
          },
          {
            "tokens": [
              "기울이고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "드셔보세요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠nd͡ʑa̠n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-함께",
      "targetTokens": [
        "함께"
      ],
      "counts": {
        "phrase": 37
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "사람과"
            ],
            "count": 4
          },
          {
            "tokens": [
              "제가"
            ],
            "count": 2
          },
          {
            "tokens": [
              "격려하고"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "했던"
            ],
            "count": 3
          },
          {
            "tokens": [
              "극복할"
            ],
            "count": 2
          },
          {
            "tokens": [
              "있고"
            ],
            "count": 2
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠mk͈e̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-함부로",
      "targetTokens": [
        "함부로"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "같아서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나"
            ],
            "count": 1
          },
          {
            "tokens": [
              "너무"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "대해"
            ],
            "count": 2
          },
          {
            "tokens": [
              "말하는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "했습니다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠mbuɾo̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-항상",
      "targetTokens": [
        "항상"
      ],
      "counts": {
        "phrase": 53
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "끝은"
            ],
            "count": 5
          },
          {
            "tokens": [
              "헤어짐은"
            ],
            "count": 2
          },
          {
            "tokens": [
              "날은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "좋죠"
            ],
            "count": 2
          },
          {
            "tokens": [
              "같은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "결과를"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ha̠ŋsʰa̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-해외",
      "targetTokens": [
        "해외"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "공포영화"
            ],
            "count": 1
          },
          {
            "tokens": [
              "드디어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "부자들"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "여행"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "에서도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "hɛ̝ø̞",
          "hɛ̝we̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-핸드폰",
      "targetTokens": [
        "핸드폰"
      ],
      "counts": {
        "phrase": 22
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "결국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자친구한테"
            ],
            "count": 1
          },
          {
            "tokens": [
              "떨어뜨려서"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "공개해"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가게에서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "게임"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "hɛ̝ndɯpʰo̞n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-행위를",
      "targetTokens": [
        "행위를"
      ],
      "counts": {
        "phrase": 1
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "위배되는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "하면"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [
        {
          "sourceId": "local-government",
          "count": 1
        }
      ],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-향수",
      "targetTokens": [
        "향수"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "선물로"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "등을"
            ],
            "count": 2
          },
          {
            "tokens": [
              "뭐로"
            ],
            "count": 1
          },
          {
            "tokens": [
              "뿌려도"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "çja̠ŋsʰu"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-현실",
      "targetTokens": [
        "현실"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "대한민국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "되어가는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "알겠네"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "그대로를"
            ],
            "count": 1
          },
          {
            "tokens": [
              "어떻게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "연애로"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "çjʌ̹nɕʰiɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-호감",
      "targetTokens": [
        "호감"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "급"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "남자는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "간다"
            ],
            "count": 1
          },
          {
            "tokens": [
              "생겼어"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɸʷo̞ɡa̠m"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-혹시",
      "targetTokens": [
        "혹시"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "설레는데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "집유"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가능성은"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그런"
            ],
            "count": 1
          },
          {
            "tokens": [
              "딴여자를"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɸʷo̞kɕ͈i"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-혼자",
      "targetTokens": [
        "혼자"
      ],
      "counts": {
        "phrase": 81
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "나"
            ],
            "count": 5
          },
          {
            "tokens": [
              "그냥"
            ],
            "count": 2
          },
          {
            "tokens": [
              "여자친구가"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "여행"
            ],
            "count": 6
          },
          {
            "tokens": [
              "사는"
            ],
            "count": 4
          },
          {
            "tokens": [
              "좋아하는"
            ],
            "count": 3
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɸʷo̞nd͡ʑa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-화가",
      "targetTokens": [
        "화가"
      ],
      "counts": {
        "phrase": 6
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "괜히"
            ],
            "count": 1
          },
          {
            "tokens": [
              "늘"
            ],
            "count": 1
          },
          {
            "tokens": [
              "더"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "나"
            ],
            "count": 2
          },
          {
            "tokens": [
              "나서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "나있고"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɸwa̠ɡa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-화장",
      "targetTokens": [
        "화장"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "가면"
            ],
            "count": 1
          },
          {
            "tokens": [
              "예쁘게"
            ],
            "count": 1
          },
          {
            "tokens": [
              "오늘"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "지워야"
            ],
            "count": 2
          },
          {
            "tokens": [
              "떴어"
            ],
            "count": 1
          },
          {
            "tokens": [
              "무너짐"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɸwa̠d͡ʑa̠ŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-화장실",
      "targetTokens": [
        "화장실"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "으으"
            ],
            "count": 1
          },
          {
            "tokens": [
              "전에"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "급해"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "갈때"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɸwa̠d͡ʑa̠ŋɕʰiɭ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-확실히",
      "targetTokens": [
        "확실히"
      ],
      "counts": {
        "phrase": 13
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "입장을"
            ],
            "count": 2
          },
          {
            "tokens": [
              "구부러져야할때는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "노동문제쪽으로는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "하는"
            ],
            "count": 2
          },
          {
            "tokens": [
              "개혁이"
            ],
            "count": 1
          },
          {
            "tokens": [
              "관리"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɸwa̠kɕ͈iɾʝi"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-회사",
      "targetTokens": [
        "회사"
      ],
      "counts": {
        "phrase": 19
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "개박살"
            ],
            "count": 1
          },
          {
            "tokens": [
              "꾸준히"
            ],
            "count": 1
          },
          {
            "tokens": [
              "도시"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가기"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가시"
            ],
            "count": 1
          },
          {
            "tokens": [
              "그만둔"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "hø̞sʰa̠",
          "ɸwe̞sʰa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-후폭풍",
      "targetTokens": [
        "후폭풍"
      ],
      "counts": {
        "phrase": 8
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "남자에게도"
            ],
            "count": 1
          },
          {
            "tokens": [
              "달째인데"
            ],
            "count": 1
          },
          {
            "tokens": [
              "사람은"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "없나"
            ],
            "count": 2
          },
          {
            "tokens": [
              "따위는"
            ],
            "count": 1
          },
          {
            "tokens": [
              "온거"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɸʷupʰo̞k̚pʰuŋ"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-후회",
      "targetTokens": [
        "후회"
      ],
      "counts": {
        "phrase": 11
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "먹고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이번엔"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이제는"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "안"
            ],
            "count": 2
          },
          {
            "tokens": [
              "것"
            ],
            "count": 1
          },
          {
            "tokens": [
              "안해야"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɸʷuɦø̞",
          "ɸʷuβwe̞"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-훨씬",
      "targetTokens": [
        "훨씬"
      ],
      "counts": {
        "phrase": 10
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "보다"
            ],
            "count": 2
          },
          {
            "tokens": [
              "가"
            ],
            "count": 1
          },
          {
            "tokens": [
              "것보다"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "가난했음"
            ],
            "count": 1
          },
          {
            "tokens": [
              "낫네"
            ],
            "count": 1
          },
          {
            "tokens": [
              "낫다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "ɸwʌ̹ɭɕ͈in"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-휴가",
      "targetTokens": [
        "휴가"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "여름"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "가야지"
            ],
            "count": 1
          },
          {
            "tokens": [
              "고고"
            ],
            "count": 1
          },
          {
            "tokens": [
              "못"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "çjuɡa̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-휴대폰",
      "targetTokens": [
        "휴대폰"
      ],
      "counts": {
        "phrase": 7
      },
      "contexts": {
        "left": [],
        "right": [
          {
            "tokens": [
              "바꿀"
            ],
            "count": 1
          },
          {
            "tokens": [
              "액정"
            ],
            "count": 1
          },
          {
            "tokens": [
              "없이"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "çjudɛ̝pʰo̞n"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-흑인",
      "targetTokens": [
        "흑인"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "영국"
            ],
            "count": 1
          },
          {
            "tokens": [
              "예쁜"
            ],
            "count": 1
          },
          {
            "tokens": [
              "이후로"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "많아서"
            ],
            "count": 1
          },
          {
            "tokens": [
              "백임"
            ],
            "count": 1
          },
          {
            "tokens": [
              "웃기다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "xɯɡin"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-흔적",
      "targetTokens": [
        "흔적"
      ],
      "counts": {
        "phrase": 5
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "그녀의"
            ],
            "count": 1
          },
          {
            "tokens": [
              "아픔의"
            ],
            "count": 1
          }
        ],
        "right": [
          {
            "tokens": [
              "삭제하세요"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "xɯnd͡ʑʌ̹k̚"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    },
    {
      "entryId": "corpus-힘들다",
      "targetTokens": [
        "힘들다"
      ],
      "counts": {
        "phrase": 26
      },
      "contexts": {
        "left": [
          {
            "tokens": [
              "너무"
            ],
            "count": 3
          },
          {
            "tokens": [
              "거"
            ],
            "count": 2
          },
          {
            "tokens": [
              "존나"
            ],
            "count": 2
          }
        ],
        "right": [
          {
            "tokens": [
              "살려줘"
            ],
            "count": 1
          },
          {
            "tokens": [
              "지내다"
            ],
            "count": 1
          }
        ]
      },
      "pronunciations": {
        "ipa": [
          "çimdɯɭda̠"
        ],
        "sourceId": "ipa-dict-ko"
      },
      "spellings": [],
      "attestations": [],
      "observedAsrPairs": [],
      "origin": "lexical-context"
    }
  ],
  "facts": {
    "ugtphonSentences": {
      "train": 1976,
      "dev": 246,
      "test": 275
    },
    "chatbotDialogRows": 11823,
    "chatbotUniqueSentences": {
      "train": 17406,
      "holdout": 2030
    },
    "chatbotHeldoutContext": {
      "candidateWordOccurrences": 1233,
      "occurrencesWithAnObservedNeighbor": 250
    },
    "observedTokens": 80332,
    "distinctObservedTokens": 27167,
    "observedTwoTokenPhrases": 59674,
    "ipaHangulLookupKeys": 62072,
    "ipaSourceLines": 62676,
    "legalExcerpts": 7,
    "zeroth": {
      "calibration": {
        "utterances": 8,
        "speakers": 4,
        "unchangedHangulUtterances": 0,
        "utterancesWithEligibleSpans": 3,
        "eligibleReplacementSpans": 3,
        "exactPairMatches": 3
      },
      "holdout": {
        "utterances": 11,
        "speakers": 6,
        "unchangedHangulUtterances": 1,
        "utterancesWithEligibleSpans": 2,
        "eligibleReplacementSpans": 2,
        "exactPairMatches": 0
      },
      "repeatedScriptExcludedFromHoldout": 1
    },
    "candidateEntries": 641,
    "observedAsrPairTypes": 3,
    "ugtObservedSpellingTypes": 8,
    "activeLearnedCandidates": 0,
    "activeCuratedSeeds": 6,
    "validObservedAsrPairs": 3,
    "exclusionReasonCounts": {
      "no-observed-asr": 638,
      "insufficient-bilateral-context": 588,
      "insufficient-phrase-observations": 32,
      "insufficient-independent-asr": 3,
      "already-curated-target": 1,
      "standalone-syllable-risk": 1
    },
    "observedCandidateDecisions": [
      {
        "entryId": "corpus-교육부-장관이",
        "targetTokens": [
          "교육부",
          "장관이"
        ],
        "eligible": false,
        "reasonCodes": [
          "insufficient-phrase-observations",
          "insufficient-bilateral-context",
          "insufficient-independent-asr"
        ],
        "pairs": [
          {
            "heardTokens": [
              "교육보장관이"
            ],
            "reasonCodes": [
              "insufficient-independent-asr"
            ]
          }
        ]
      },
      {
        "entryId": "corpus-군량미-확보",
        "targetTokens": [
          "군량미",
          "확보"
        ],
        "eligible": false,
        "reasonCodes": [
          "insufficient-phrase-observations",
          "insufficient-bilateral-context",
          "insufficient-independent-asr"
        ],
        "pairs": [
          {
            "heardTokens": [
              "군량",
              "미역고"
            ],
            "reasonCodes": [
              "insufficient-independent-asr"
            ]
          }
        ]
      },
      {
        "entryId": "corpus-푼",
        "targetTokens": [
          "푼"
        ],
        "eligible": false,
        "reasonCodes": [
          "standalone-syllable-risk",
          "insufficient-phrase-observations",
          "insufficient-bilateral-context",
          "insufficient-independent-asr"
        ],
        "pairs": [
          {
            "heardTokens": [
              "분"
            ],
            "reasonCodes": [
              "standalone-syllable-risk",
              "insufficient-independent-asr"
            ]
          }
        ]
      }
    ],
    "learnedActivationStatus": "held-for-evidence",
    "publicInputSha256": {
      "ugt-train": "5fed8ec6f01bc5c0af19355b4c883c9333acb047a2d21b9a36add17fc5e5875e",
      "ugt-dev": "8a27047ff59cb57b80302fda95e5d4ba385e5678774098a332e06360432d4df1",
      "ugt-test": "74da9b6c973ebf573732cb336f57f476ce8b078d404ef183c489523d90c88bed",
      "ipa-ko": "369f0c900841e9314c7c8b903a64775f22470b24dc5d59820255e7c077bee87a",
      "chatbot-ko": "1475b6cd400587629532a037bab0e5cfe1966970f593be5f6711f81d1669a790",
      "zeroth-pilot": "37d5cd0bff75442e1562a7273fdef3deb0bd13376393f96201b3153e24c3e626"
    }
  }
};
