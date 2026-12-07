Below is **clean, structured website copy** you can drop into a `content-reference.md` file *and* reuse directly inside a Cursor master prompt. It’s written to be neutral, historically grounded, and appropriate for a small volunteer-run nonprofit.

I’ve also included a **Cursor/MCP usage section** at the end that you can lift verbatim.

---

# Rantoul Historical Society — Content Reference

## About Page

### Page Purpose

Introduce the organization, establish credibility, explain why it exists, and set context for exhibits, visits, and future support.

---

### About the Rantoul Historical Society

The Rantoul Historical Society is a volunteer-driven nonprofit organization dedicated to collecting, preserving, and sharing the history of Rantoul, Illinois and the surrounding area.

Located at **1040 Klein Avenue**, the Society operates a local history museum that houses artifacts, photographs, documents, and memorabilia donated by members of the community. Together, these items tell the story of Rantoul’s people, institutions, and everyday life across generations.

The Society focuses on preserving local history that might otherwise be lost — from early settlement and railroad development to the profound influence of Chanute Air Force Base and the community’s continued evolution after its closure.

---

### Mission Statement

The mission of the Rantoul Historical Society is to preserve and interpret the history of Rantoul and its region, educate the public about our shared heritage, and promote community pride through accessible exhibits, research resources, and educational opportunities.

---

### Vision Statement

The Rantoul Historical Society envisions a community where residents and visitors can explore, understand, and appreciate the unique history of Rantoul — recognizing how the past shapes the present and informs the future.

---

### What We Do

The Rantoul Historical Society works to:

* Collect and preserve historical artifacts, photographs, and documents related to Rantoul and the surrounding area
* Maintain a local history museum open to the public
* Share stories that reflect everyday life, local institutions, and major events in the community
* Provide educational resources for students, researchers, and history enthusiasts
* Serve as a steward of Rantoul’s historical identity for future generations

---

### Our Museum

The Society’s museum serves as a community archive and storytelling space. Exhibits highlight themes such as:

* Early settlement and town development
* The railroad and its role in shaping Rantoul
* Chanute Air Force Base and its impact on the community
* Local businesses, schools, and civic life
* Family histories and personal artifacts donated by residents

Exhibits evolve over time as new materials are collected and stories are shared.

---

## Visit Page (Structured Copy)

### Visiting the Museum

The Rantoul Historical Society Museum welcomes visitors interested in learning more about the community’s history.

**Location:**
1040 Klein Avenue
Rantoul, Illinois

**Admission:**
Admission is free. Free-will donations are appreciated and help support preservation efforts.

**Hours:**
Museum hours vary by season and volunteer availability. Please check our Facebook page or contact us for the most current schedule.

---

## Support Page (Future-Ready Copy)

### Supporting the Rantoul Historical Society

The Rantoul Historical Society relies on the support of members, volunteers, and the community to continue preserving Rantoul’s history.

Ways to support the Society include:

* Becoming a member
* Volunteering your time
* Donating artifacts or historical materials
* Making financial contributions (online donations planned for the future)

---

## Notes on Donations (Internal / Planning)

**Current State**

* Donations are accepted in person as free-will contributions
* No online donation system is currently in place

**Future Options (Low Overhead)**

* PayPal Donate button
* Stripe donation form
* Donorbox (Stripe/PayPal backed, nonprofit-friendly)
* Square payment links (if physical POS is used)

These should be treated as **Phase 2+ features** and not required for initial launch.
---

## Shop (Chanute Memorabilia)

**Source:** email from the Society, Dec 2026: "The coin is $10…Coffee Mug $10..Shot Glass $5. These items do not include shipping. Pls add to our site."

`scripts/check-shop.mjs` reads this table and fails the build if `src/data/shop.ts` or the built `/shop` page disagree with it. Prices are whole dollars, shipping not included.

| id | Item | Price |
|----|------|-------|
| coin | Chanute AFB Golden Anniversary Coin | $10 |
| mug | Chanute "End of an Era" Coffee Mug | $10 |
| shot-glass | Chanute Shot Glass | $5 |

**Checkout:** Stripe Payment Links, pending setup of the Society's Stripe account. Until then the page shows "Call to order." Shipping is charged at checkout (USPS), and pickup at the museum is free.
