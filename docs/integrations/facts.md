# FACTS SIS: integration reference

Reference for shule builds that touch FACTS (Nelnet). FACTS SIS was formerly RenWeb, and its setup pages still live on `renweb.com`. Compiled 2026-11-29. Facts marked **(verified)** were read from FACTS or partner docs. Facts marked **(to verify)** need confirmation.

FACTS has no public developer portal or llms.txt. Its integration access is **gated: the school requests it and FACTS issues credentials**.

---

## 1. Company context (verified)
- FACTS is a Nelnet company. Its core lines are education technology, education services, and financial management. In July 2024, Nelnet folded several brands (CD2 Learning, Catholic Faith Technologies, My Catholic Faith Delivered, aware3) into FACTS.
- It serves 12,000+ organizations and 4M+ learners. Its products span the SIS, enrollment, tuition administration, financial management, and family engagement.
- Competitors pitch against FACTS on its weak integrations, its lack of a general ledger, and its reporting. Treat that as vendor marketing, but it does point to where client pain may sit.

## 2. Ways in

| Route | Notes |
|---|---|
| **OneRoster API** (main route) | Rostering endpoints: academicSessions, classes, courses, demographics, enrollments, gradingPeriods, orgs, schools, students, teachers, terms, and users |
| **Partner API integrations** | FACTS runs a partner ecosystem. Some partners get real-time API data sharing (e.g. Pikmykid). (to verify) Access requires joining the FACTS partner program, which has no public docs. |
| **CSV / SFTP exports** | (to verify) The usual fallback for legacy FACTS systems and custom reports |

## 3. OneRoster setup (verified)
1. Log in to FACTS SIS and go to **System → Configuration → SIS Integrations**. This page needs the "SIS Integrations" security right.
2. Click **OneRoster**, then **API Export**, and fill out the signup form.
3. An integration specialist follows up. **FACTS supplies the client ID, client secret, and base URL.**

Microsoft School Data Sync lists FACTS as a supported OneRoster provider.

## 4. To verify
- Whether OneRoster on FACTS is read-only or supports grade passback
- The OneRoster version (1.1 vs 1.2) and whether it supports `dateLastModified` delta filtering
- Rate limits
- Whether any non-roster data (tuition, admissions, family records) is reachable outside the partner program

## 5. Build patterns for shule
1. **Default to OneRoster.** shule's worker can use one generic OneRoster client for FACTS, Veracross (API Plus for Academics), Blackbaud, and Canvas imports. Build it once.
2. **Interview targets:** tuition, billing, and enrollment workflows are FACTS's center of gravity, and integrations are its reported weak spot. Both make good areas for an LSS audit (manual re-keying between FACTS and the LMS or website).
3. **Plan for gated access:** each school's admin has to request credentials, which takes days. Build that wait into the client onboarding flow.
