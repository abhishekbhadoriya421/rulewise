# RuleWise: where does the current search fail?

Tested on 28 December 2026 with 42 stored chunks (29 from the MDU ordinance, 13 from the resume).

**Short answer:** hybrid search would fix 3 of the 17 failures. All 3 are questions about a rare name or term. It would not fix questions like "What does clause 8 say?", which are the biggest group of failures. There the reranker is the main problem.

## 1. Totals

| | First 40 questions | Extra 20 questions | All 60 |
|---|---|---|---|
| Correct | 28 | 15 | **43** |
| A. Search miss | 7 | 5 | **12** |
| B. Rerank miss | 3 | 0 | **3** |
| C. LLM mistake | 2 | 0 | **2** |
| Search misses that hybrid search would fix | 0 | 3 | **3** |

- The first 40 questions gave no hybrid use case, so I wrote 20 more. That gave 3, so I stopped there.
- I chose questions that are likely to fail. Do not read 43 out of 60 as the normal accuracy of the app.
- 21 questions had the form "What does clause X say?". 13 of them failed. Only 4 of the other 39 failed.

## 2. Use cases for hybrid search

| Question | Correct answer and page | What my app said | Vector rank | BM25 rank |
|---|---|---|---|---|
| 50. What does the Academic Council prescribe? | The syllabus and scheme of examination. (ordinance, page 1) | I don't know. | 19 | 1 |
| 52. Where was Winston used? | For logging, in the APIs built at Samarth E-Gov. (resume, page 1) | Information not found in the rulebook | 12 | 3 |
| 53. What is the batch size of the Redis queue? | 5,000. (resume, page 1) | I don't know. | 4 | 1 |

With the hybrid chunks, the LLM gave the correct answer to all 3. I repeated each one 3 more times and it was correct every time.

- **Question 50 is the best example.** The app fetched all 10 chunks, but the right one was at rank 19. BM25 put it first because "Academic Council" appears only once in the PDF.
- **Question 52:** no chunk passed the 0.75 distance limit in `search()`, so the app had nothing to read. Removing the limit does not fix it, because the right chunk is at rank 12.
- **Question 53 has a simpler fix.** The right chunk was at rank 4, but its distance was 0.759, just over the 0.75 limit. Without the limit, it reaches the final 3 even without BM25.

So 2 of the 3 cases (50 and 52) really need hybrid search.

## 3. The other failures

### A. Search misses that hybrid search would not fix

| Question | Correct answer and page | What my app said | Vector rank | BM25 rank | Why it failed |
|---|---|---|---|---|---|
| 7. What does clause 8 say? | The medium of instruction and examination is English, with English and Hindi for the B.A./B.Sc./B.Com. B.Ed. programme. (ordinance, page 2) | I don't know. | 12 | 3 | Only 1 chunk passed the distance limit. BM25 finds the right chunk, but the reranker drops it. |
| 9. What does clause 11(ii) say? | Promotion to the 3rd semester needs at least 50% of the 1st semester papers; the 5th needs all 1st semester papers. (ordinance, page 3) | I don't know. | 14 | 4 | BM25 finds it, but the reranker drops it. |
| 14. What does clause 3 say? | Eligibility for admission: 10+2 from the Board of School Education, Bhiwani or an equivalent exam recognised by the University (Open School candidates are not eligible for B.Pharmacy). (ordinance, page 1) | I don't know. | 22 | 6 | BM25 finds it, but the reranker drops it. |
| 15. What does clause 4 say? | Every candidate is examined in the subjects laid down in the syllabus and scheme set by the Academic Council; fail/re-appear candidates follow the syllabus of regular students. (ordinance, page 1) | I don't know. | 18 | 8 | BM25 finds it, but the reranker drops it. |
| 18. What does clause 9 say? | Minimum pass marks each semester: 40% in each theory paper, 40% in each practical/viva/project, 40% in aggregate (50% for B.Pharmacy). (ordinance, page 2) | I don't know. | 20 | no match | BM25 cannot find it: the text "9." is in the chunk before the one with the marks. |
| 19. What does clause 15 say? | Successful candidates are placed in three divisions on aggregate marks of all eight semesters: 60% or more First, 50% to below 60% Second, below 50% Third. (ordinance, page 4) | I don't know. | 11 | 1 | BM25 puts it first, but the reranker still drops it. |
| 21. What does clause 11(iii) say? | A B.A./B.Sc./B.Com. B.Ed. candidate who fails or does not complete the school internship, but passes everything else, must repeat the complete internship in the next academic session. (ordinance, page 3) | I don't know. | 7 | no match | BM25 cannot find it: the clause is cut, and the rule is in the chunk after "(iii)". |
| 41. What does clause 9(iii) say? | 40% is needed in the aggregate of each theory paper and internal assessment (and practical, where it is part of the theory paper). (ordinance, page 2) | I don't know. | 19 | 6 | BM25 finds it, but the reranker drops it. |
| 44. What does clause 7(d) say? | B.A./B.Sc./B.Com. B.Ed. students need at least 25% in the aggregate of all subjects in the House Examination. (ordinance, page 2) | I don't know. | 17 | 14 | Neither search finds it. The PDF writes "d." far away from "7.". |

In 6 of these 9 questions (7, 9, 14, 15, 19 and 41), BM25 had the right chunk in its top 10, but the reranker did not keep it. The reranker seems to prefer chunks that contain the word "clause" over the chunk that starts with the right number. **If you want clause questions to work, adding BM25 before the current reranker is not enough.**

### B. Rerank misses

| Question | Correct answer and page | What my app said | Vector rank | BM25 rank | Why it failed |
|---|---|---|---|---|---|
| 3. What does clause 13 say? | Results are declared as early as possible; a higher semester result is provisional if the lower semester is not cleared. (ordinance, page 3) | Clause 13 says that soon after the termination of the examination, the Controller of Examinations shall declare the result as early as possible. | 4 | no match | Incomplete: the rule about provisional results is missing. It is in the next chunk, which the reranker put 4th. |
| 5. What does clause 17 say? | Training, field and project reports must reach the office within 20 days after the theory exams start. (ordinance, page 4) | I don't know | 1 | 2 | Vector search had it 1st. The reranker moved it to 4th. |
| 8. What does clause 2 say? | The Controller of Examinations notifies the examination schedule, including the dates for exam forms with and without late fee. (ordinance, page 1) | I don't know. | 9 | 2 | The reranker put it 4th. |

### C. LLM mistakes

| Question | Correct answer and page | What my app said | Vector rank | BM25 rank | Why it failed |
|---|---|---|---|---|---|
| 17. What does clause 7 say? | Conditions to appear in the exam: good character, on the rolls during the semester, at least 75% attendance (up to 20% relaxation), and 25% in House Examination for the B.Ed. integrated programmes. (ordinance, page 2) | Clause 7 says a candidate must bear a good character, be on the rolls of the department/college/institution, and attend at least 75% of lectures, with up to 20% relaxation allowed under specific grounds like self-illness or illness. | 2 | 3 | Incomplete: the 25% House Examination rule is missing. The clause is split over several chunks, so this is partly a chunking problem. |
| 24. What percentage in Diploma in Pharmacy is needed for lateral entry? | 55% in aggregate. (ordinance, page 1) | The context states that for lateral entry in B.Pharmacy, a student must have passed Diploma in Pharmacy from an institution recognised by the Pharmacy Council of India, but it does not specify the required percentage in Diploma in Pharmacy. Therefore, I don't know. | 1 | 1 | The right chunk was 1st and says "55% marks in aggregate in Diploma in Pharmacy". The LLM missed it. |

## 4. Things I noticed in the app (nothing was changed)

1. **The distance limit removes good chunks.** `search(question, 10)` often returns fewer than 10 chunks because of `threshold = 0.75`. For question 7 it returned 1, and for question 52 it returned 0.
2. **Chunks cut clauses in the middle.** They are cut every 500 characters, so a clause number and its rule can end up in different chunks (questions 18 and 21).
3. **`requirements.txt` has `tokenizers==1.0.1`**, but your venv has 0.23.3 and you said it must stay below 1.0. A fresh install would break your rule.
4. **The prompt in `app/services/llm.py` has a typo:** "one oretwo lines".

## 5. Choices I made

- **Database:** opening ChromaDB changes its files, even for reading. My first short runs opened your real `chroma_db/`. This added 2 rows to an internal lock table and changed a small index file. All 42 chunks and their metadata are the same as before. After I saw this, the script used a temporary copy.
- **Right chunk:** when a clause is split, I used the chunk that holds the actual rule or the missing part. I corrected the proofs of questions 3 and 21 for this reason and ran all 40 questions again. With the old proof, question 21 would have counted as a hybrid use case, but its chunk did not contain the full rule.
- **Incomplete answers:** I counted questions 3 and 17 as failures because part of the clause is missing. If you accept them, the total is 45 correct and 15 failed. Question 20 also leaves out the note about B.Pharmacy, but the clause itself is complete, so I counted it as correct.
- **Question 10** is correct although its right chunk was not in the final 3. Another chunk also mentions 50% for B.Pharmacy.
- **Answers can change between runs.** For question 5, the app sometimes says "I don't know" and sometimes invents a rule. The tables show the last full run.
- **Small test:** 42 chunks is very few. With more PDFs, the right chunk has more competition, so test again when you add more.

## Files

- `questions.json` and `questions_2.json`: the 40 + 20 questions
- `results.json` and `results_2.json`: ranks, chunks and exact answers for every question
- `run_eval.py`: the test script. Run it from the project root:
  `venv/bin/python evaluation/run_eval.py evaluation/questions.json evaluation/results.json`
