from planner import Plan


def demo():
    names = """Programming I|Linear Algebra|Digital Logic|Discrete Mathematics|Academic Writing
Programming II|Calculus|Computer Architecture|Probability|Web Development
Algorithms & Data Structures|Database Systems|Operating Systems|Software Engineering|Computer Networks
Machine Learning|Distributed Systems|Human–Computer Interaction|Information Security|Research Methods
Cloud Computing|Data Visualization|Mobile Development|Compiler Design|Team Project
Ethics in Computing|Advanced Algorithms|Industry Seminar|Bachelor’s Thesis""".splitlines()
    modules = []
    for t, line in enumerate(names, 1):
        for i, title in enumerate(line.split("|"), 1):
            modules.append(
                dict(
                    code=f"CS{t}0{i}",
                    title=title,
                    ects=12 if title.endswith("Thesis") else 6,
                    kind="Elective" if t == 5 and i < 5 else "Core",
                    requires=[f"CS{t-1}0{i}"] if t > 1 else [],
                    term=t,
                    status="Passed" if t < 3 else "Active" if t == 3 else "Planned",
                    slot=f"{i} 10:00-11:30",
                    attempts=3,
                    deadline=f"2027-01-{10+i:02}" if t == 3 else None,
                    source=f"Nordheim • CS Handbook 2025 §{t}.{i}",
                    confidence=1,
                )
            )
    return Plan(
        name="B.Sc. Computer Science",
        school="Nordheim University",
        year=2025,
        current=3,
        electives=24,
        cap=30,
        modules=modules,
    )
