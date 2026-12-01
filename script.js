// Supabase 프로젝트 연결
const SUPABASE_URL = "https://pfwkowzmiugsumbkghze.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_1QpdQwl0j8e0ntbf0kSy2Q_1z-IJWcu";

// Supabase 클라이언트 생성
const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);

// 1. 메뉴 요소 가져오기
const menus = document.querySelectorAll(".navigation a");

// 2. 화면 요소 가져오기
const views = document.querySelectorAll(".view");

// 3. 메뉴를 클릭했을 때 실행할 기능
menus.forEach(function(menu) {

    menu.addEventListener("click", function(event) {

        // 링크의 기본 이동 동작 막기
        event.preventDefault();

        // 클릭한 메뉴의 화면 이름 확인
        const target = menu.dataset.view;

        // 모든 메뉴에서 active 제거
        menus.forEach(function(item) {
            item.classList.remove("active");
        });

        // 클릭한 메뉴에 active 추가
        menu.classList.add("active");

        // 모든 화면 숨기기
        views.forEach(function(view) {
            view.classList.remove("active");
        });

        // 선택한 화면 보여주기
        document.getElementById(target + "View").classList.add("active");

    });

});
// ==================================
// 4단계: 실제 달력 기능
// ==================================

// 현재 표시할 연도와 월
let currentDate = new Date();

// 선택한 날짜
let selectedDate = null;


// HTML 요소 가져오기
const currentMonthElement = document.getElementById("currentMonth");
const calendarDatesElement = document.getElementById("calendarDates");
const selectedDateElement = document.getElementById("selectedDate");

const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");


// 달력 그리기 함수
function renderCalendar() {

    // 현재 연도와 월 가져오기
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // 화면에 연도와 월 표시
    currentMonthElement.textContent =
        year + "년 " + (month + 1) + "월";

    // 해당 월의 첫 번째 요일
    const firstDay = new Date(year, month, 1).getDay();

    // 해당 월의 마지막 날짜
    const lastDate = new Date(year, month + 1, 0).getDate();

    // 기존 날짜 지우기
    calendarDatesElement.innerHTML = "";

    // 첫 날짜가 시작하기 전까지 빈칸 만들기
    for (let i = 0; i < firstDay; i++) {

        const emptyCell = document.createElement("div");

        calendarDatesElement.appendChild(emptyCell);

    }

    // 1일부터 마지막 날짜까지 반복
    for (let day = 1; day <= lastDate; day++) {

        // 날짜 버튼 만들기
        const dateButton = document.createElement("button");

        dateButton.textContent = day;

        dateButton.classList.add("calendar-date");

        dateButton.type = "button";
        // 현재 날짜를 YYYY-MM-DD 형식으로 만들기
        const dateString =
            year + "-" +
            String(month + 1).padStart(2, "0") + "-" +
            String(day).padStart(2, "0");


        // 해당 날짜에 메모가 있는지 확인
        const hasMemo = memos.some(function(memo) {

            return memo.date === dateString;

        });


        // 메모가 있다면 표시 추가
        if (hasMemo) {

            dateButton.classList.add("has-memo");

        }


        // 이미 선택된 날짜인지 확인
        if (
            selectedDate &&
            selectedDate.getFullYear() === year &&
            selectedDate.getMonth() === month &&
            selectedDate.getDate() === day
        ) {
            dateButton.classList.add("selected");
        }

        // 날짜 버튼을 클릭했을 때
dateButton.addEventListener("click", function() {

    selectedDate = new Date(year, month, day);

    selectedDateElement.textContent =
        year + "년 " + (month + 1) + "월 " + day + "일";

    renderCalendar();

    // 선택한 날짜의 메모 표시
    renderCalendarMemos();

});

        // 날짜 버튼을 달력에 추가
        calendarDatesElement.appendChild(dateButton);

    }

}


// 이전 달 버튼
prevMonthButton.addEventListener("click", function() {

    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);

    selectedDate = null;

    selectedDateElement.textContent = "날짜를 선택해주세요.";

    renderCalendar();
    renderCalendarMemos();

});


// 다음 달 버튼
nextMonthButton.addEventListener("click", function() {

    currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);

    selectedDate = null;

    selectedDateElement.textContent = "날짜를 선택해주세요.";

    renderCalendar();
    renderCalendarMemos();

});


// 처음 화면을 열었을 때 달력 표시
// ==================================
// 5단계: 과목 관리 기능
// ==================================

// HTML 요소 가져오기
const subjectInput = document.getElementById("subjectInput");
const addSubjectButton = document.getElementById("addSubjectButton");
const subjectList = document.getElementById("subjectList");
const selectedSubjectTitle = document.getElementById("selectedSubjectTitle");
const subjectMemoList = document.getElementById("subjectMemoList");

// 현재 선택된 과목 상태
let selectedSubject = null;

// 저장된 과목 불러오기
let subjects = [];

try {
    subjects = JSON.parse(localStorage.getItem("moaSubjects")) || [];
} catch (error) {
    subjects = [];
}


// 과목 목록 저장하기
function saveSubjects() {
    localStorage.setItem("moaSubjects", JSON.stringify(subjects));
}


// 선택한 과목의 메모 목록 화면에 표시하기
function renderSubjectMemos() {
    subjectMemoList.innerHTML = "";

    // 선택된 과목이 없는 경우
    if (!selectedSubject) {
        selectedSubjectTitle.textContent = "과목별 메모";
        const message = document.createElement("p");
        message.textContent = "과목 카드를 클릭하면 해당 과목의 메모가 표시됩니다.";
        subjectMemoList.appendChild(message);
        return;
    }

    selectedSubjectTitle.textContent = selectedSubject + " 메모";

    // 선택한 과목과 일치하는 메모 필터링
    const filteredMemos = memos.filter(function(memo) {
        return memo.subject === selectedSubject;
    });

    if (filteredMemos.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "이 과목에 작성된 메모가 없습니다.";
        subjectMemoList.appendChild(emptyMessage);
        return;
    }

    filteredMemos.forEach(function(memo) {
        const card = document.createElement("div");
        card.classList.add("memo-card");

        const category = document.createElement("span");
        category.textContent = memo.category;
        category.classList.add("memo-category");

        const title = document.createElement("h3");
        title.textContent = memo.title;

        const info = document.createElement("p");
        info.textContent = memo.date + " | " + memo.subject;
        info.classList.add("memo-info");

        const content = document.createElement("p");
        content.textContent = memo.content;
        content.classList.add("memo-content");

        card.appendChild(category);
        card.appendChild(title);
        card.appendChild(info);
        card.appendChild(content);

        subjectMemoList.appendChild(card);
    });
}


// 과목 목록 화면에 표시하기
function renderSubjects() {

    // 기존 목록 비우기
    subjectList.innerHTML = "";

    // 등록된 과목이 없는 경우
    if (subjects.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "아직 등록된 과목이 없습니다.";

        subjectList.appendChild(emptyMessage);

        return;
    }

    // 등록된 과목을 하나씩 화면에 표시
    subjects.forEach(function(subject, index) {

        // 과목 카드 생성
        const card = document.createElement("div");
        card.classList.add("subject-card");
        card.style.cursor = "pointer";

        // 현재 선택된 과목 강조 표시
        if (selectedSubject === subject) {
            card.style.outline = "2px solid #4a6cf7";
        }

        // 과목 이름
        const title = document.createElement("h3");
        title.textContent = subject;

        // 삭제 버튼
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "삭제";
        deleteButton.classList.add("delete-subject");
        deleteButton.type = "button";

        // 삭제 버튼 클릭 기능
        deleteButton.addEventListener("click", function(event) {
            event.stopPropagation(); // 카드 클릭 이벤트 중복 실행 방지

            const confirmDelete = confirm(
                "'" + subject + "' 과목을 삭제하면 해당 과목의 메모도 모두 삭제됩니다. 삭제할까요?"
            );
            if (!confirmDelete) return;

            if (selectedSubject === subject) {
                selectedSubject = null;
            }

            // 1. 과목 삭제 및 저장
            subjects.splice(index, 1);
            saveSubjects();

            // 2. 삭제된 과목의 메모도 함께 제거 및 저장
            memos = memos.filter(function(memo) {
                return memo.subject !== subject;
            });
            saveMemos();

            // 3. 화면 전체 동기화
            renderSubjects();
            renderSubjectMemos();
            renderSubjectOptions();
            renderMemos();
            renderCalendar();
            renderCalendarMemos();
            renderRecentMemos();
        });

        // 과목 카드 클릭 시 해당 과목의 메모 표시
        card.addEventListener("click", function() {
            selectedSubject = subject;
            renderSubjects();
            renderSubjectMemos();
        });

        // 카드에 요소 추가
        card.appendChild(title);
        card.appendChild(deleteButton);

        // 과목 목록에 카드 추가
        subjectList.appendChild(card);

    });

}


// 새로운 과목 추가하기
function addSubject() {

    // 입력한 과목 이름 가져오기
    const subjectName = subjectInput.value.trim();

    // 빈칸인지 확인
    if (subjectName === "") {

        alert("과목 이름을 입력해 주세요.");

        return;
    }

    // 중복 과목 확인
    if (subjects.includes(subjectName)) {

        alert("이미 등록된 과목입니다.");

        return;
    }

    // 과목 목록에 추가
    subjects.push(subjectName);

    // 저장
    saveSubjects();

    // 화면 갱신
    renderSubjects();

    // 입력창 비우기
    subjectInput.value = "";

}


// 과목 추가 버튼 클릭
addSubjectButton.addEventListener("click", addSubject);


// Enter 키로도 과목 추가
subjectInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        addSubject();

    }

});


// 처음 화면을 열었을 때 과목 목록 표시
renderSubjects();

// ==================================
// 6단계: 메모 작성 기능
// ==================================

// HTML 요소 가져오기
const memoTitle = document.getElementById("memoTitle");
const memoDate = document.getElementById("memoDate");
const memoSubject = document.getElementById("memoSubject");
const memoCategory = document.getElementById("memoCategory");
const memoContent = document.getElementById("memoContent");

const addMemoButton = document.getElementById("addMemoButton");
const memoList = document.getElementById("memoList");


// 과목 선택창에 등록된 과목 표시하기
function renderSubjectOptions() {

    // 기존 선택 항목 비우기
    memoSubject.innerHTML = "";

    // 기본 안내 항목 만들기
    const defaultOption = document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent = "과목을 선택하세요.";

    memoSubject.appendChild(defaultOption);

    // 등록된 과목을 선택 항목으로 추가
    subjects.forEach(function(subject) {

        const option = document.createElement("option");

        option.value = subject;
        option.textContent = subject;

        memoSubject.appendChild(option);

    });

}


// 오늘 날짜를 기본 날짜로 설정하기
const today = new Date();

const todayString =
    today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0") + "-" +
    String(today.getDate()).padStart(2, "0");

memoDate.value = todayString;


// 작성한 메모 불러오기
let memos = [];

try {

    memos = JSON.parse(localStorage.getItem("moaMemos")) || [];

} catch (error) {

    memos = [];

}


// 메모 저장하기
function saveMemos() {

    localStorage.setItem("moaMemos", JSON.stringify(memos));

}


// 메모 목록을 화면에 표시하기
function renderMemos() {

    // 기존 목록 비우기
    memoList.innerHTML = "";

    // 메모가 없는 경우
    if (memos.length === 0) {

        const emptyMessage = document.createElement("p");

        emptyMessage.textContent = "아직 작성한 메모가 없습니다.";

        memoList.appendChild(emptyMessage);

        return;
    }


    // 메모를 하나씩 카드로 표시
    memos.forEach(function(memo, index) {

        // 카드 생성
        const card = document.createElement("div");

        card.classList.add("memo-card");


        // 메모 종류
        const category = document.createElement("span");

        category.textContent = memo.category;
        category.classList.add("memo-category");


        // 제목
        const title = document.createElement("h3");

        title.textContent = memo.title;


        // 날짜와 과목
        const info = document.createElement("p");

        info.textContent = memo.date + " | " + memo.subject;
        info.classList.add("memo-info");


        // 내용
        const content = document.createElement("p");

        content.textContent = memo.content;
        content.classList.add("memo-content");


        // 수정 버튼
        const editButton = document.createElement("button");

        editButton.textContent = "수정";
        editButton.classList.add("delete-subject");


        // 수정 버튼 클릭 기능
        editButton.addEventListener("click", function() {

            const newTitle = prompt(
                "새로운 제목을 입력하세요.",
                memo.title
            );

            if (newTitle === null) return;

            if (newTitle.trim() === "") {

                alert("제목을 입력해 주세요.");
                return;

            }


            const newContent = prompt(
                "새로운 내용을 입력하세요.",
                memo.content
            );

            if (newContent === null) return;

            if (newContent.trim() === "") {

                alert("내용을 입력해 주세요.");
                return;

            }


            // 새로운 내용으로 변경
            memo.title = newTitle.trim();
            memo.content = newContent.trim();


            // 변경 사항 저장 및 화면 갱신
            saveMemos();

            renderMemos();
            renderCalendarMemos();
            renderSubjectMemos();
            renderRecentMemos(); //

        });


        // 삭제 버튼
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "삭제";
        deleteButton.classList.add("delete-subject");


        // 삭제 버튼 클릭 기능
        deleteButton.addEventListener("click", function() {

            const confirmDelete = confirm("이 메모를 삭제할까요?");

            if (!confirmDelete) return;


            // 선택한 메모 삭제
            memos.splice(index, 1);


            // 변경 사항 저장 및 화면 갱신
            saveMemos();

            renderMemos();
            renderCalendar();
            renderCalendarMemos();
            renderSubjectMemos();
            renderRecentMemos(); //

        });


        // 버튼 영역
        const buttonArea = document.createElement("div");

        buttonArea.style.display = "flex";
        buttonArea.style.gap = "8px";
        buttonArea.style.marginTop = "15px";

        buttonArea.appendChild(editButton);
        buttonArea.appendChild(deleteButton);


        // 카드에 요소 추가
        card.appendChild(category);
        card.appendChild(title);
        card.appendChild(info);
        card.appendChild(content);
        card.appendChild(buttonArea);


        // 메모 목록에 카드 추가
        memoList.appendChild(card);

    });

}


// 메모 등록하기
function addMemo() {

    // 입력한 값 가져오기
    const title = memoTitle.value.trim();
    const date = memoDate.value;
    const subject = memoSubject.value;
    const category = memoCategory.value;
    const content = memoContent.value.trim();


    // 필수 항목 확인
    if (
        title === "" ||
        date === "" ||
        subject === "" ||
        content === ""
    ) {

        alert("모든 항목을 입력해 주세요.");

        return;
    }


    // 새로운 메모 객체 만들기
    const newMemo = {

        title: title,
        date: date,
        subject: subject,
        category: category,
        content: content

    };


// 메모 배열에 추가
memos.push(newMemo);


// 화면 갱신 및 저장
saveMemos();
renderMemos();
renderCalendar();
renderCalendarMemos();
renderSubjectMemos();
renderRecentMemos(); //


// 입력창 초기화
    memoTitle.value = "";
    memoContent.value = "";

    memoDate.value = todayString;
    memoSubject.value = "";
    memoCategory.value = "수업 내용";

}


// 메모 등록 버튼 클릭
addMemoButton.addEventListener("click", addMemo);


// 과목 선택창 표시
renderSubjectOptions();
// 메모 작성 메뉴를 누를 때마다 과목 목록 갱신
menus.forEach(function(menu) {

    menu.addEventListener("click", function() {

        if (menu.dataset.view === "write") {

            renderSubjectOptions();

        }

    });

});



// 처음 화면을 열었을 때 메모 목록 표시
renderMemos();
// 선택한 날짜의 메모 표시하기
function renderCalendarMemos() {

    // 메모 표시 영역 가져오기
    const calendarMemoList =
        document.getElementById("calendarMemoList");

    // 기존 내용 비우기
    calendarMemoList.innerHTML = "";


    // 선택한 날짜가 없는 경우
    if (selectedDate === null) {

        const message = document.createElement("p");

        message.textContent = "달력에서 날짜를 선택해 주세요.";
        message.classList.add("no-calendar-memo");

        calendarMemoList.appendChild(message);

        return;
    }


    // 선택한 날짜를 YYYY-MM-DD 형식으로 변환
    const selectedDateString =
        selectedDate.getFullYear() + "-" +
        String(selectedDate.getMonth() + 1).padStart(2, "0") + "-" +
        String(selectedDate.getDate()).padStart(2, "0");


    // 선택한 날짜와 일치하는 메모만 찾기
    const filteredMemos = memos.filter(function(memo) {

        return memo.date === selectedDateString;

    });


    // 해당 날짜에 메모가 없는 경우
    if (filteredMemos.length === 0) {

        const message = document.createElement("p");

        message.textContent = "이 날짜에는 작성된 메모가 없습니다.";
        message.classList.add("no-calendar-memo");

        calendarMemoList.appendChild(message);

        return;
    }


    // 해당 날짜의 메모 표시
    filteredMemos.forEach(function(memo) {

        const card = document.createElement("div");

        card.classList.add("calendar-memo-card");


        const category = document.createElement("span");

        category.textContent = memo.category;
        category.classList.add("memo-category");


        const title = document.createElement("h4");

        title.textContent = memo.title;


        const subject = document.createElement("p");

        subject.textContent = "과목: " + memo.subject;


        const content = document.createElement("p");

        content.textContent = memo.content;


        card.appendChild(category);
        card.appendChild(title);
        card.appendChild(subject);
        card.appendChild(content);

        calendarMemoList.appendChild(card);

    });

}
renderCalendar();
renderCalendarMemos();

// 회원가입 기능
async function signUp() {
    const email = document.getElementById("authEmail").value;
    const password = document.getElementById("authPassword").value;

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password
    });

    const message = document.getElementById("authMessage");

    if (error) {
        message.textContent = error.message;
    } else {
        message.textContent = "회원가입 요청이 완료되었습니다. 이메일을 확인해 주세요.";
    }
}

// 회원가입 버튼 연결
document.getElementById("signUpButton").addEventListener("click", signUp);

// 로그인 기능
async function login() {
    const email = document.getElementById("authEmail").value;
    const password = document.getElementById("authPassword").value;

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    const message = document.getElementById("authMessage");

    if (error) {
        message.textContent = error.message;
    } else {
    message.textContent = "로그인 성공!";
    console.log("로그인한 사용자:", data.user);

    await checkLoginStatus();
    }
}

// 로그인 버튼 연결
document.getElementById("loginButton").addEventListener("click", login);

// 로그아웃 기능
async function logout() {
    const { error } = await supabaseClient.auth.signOut();

    const message = document.getElementById("authMessage");

    if (error) {
        message.textContent = error.message;
    } else {
        message.textContent = "로그아웃되었습니다.";
        checkLoginStatus();
    }
}

// 로그아웃 버튼 연결
document.getElementById("logoutButton").addEventListener("click", logout);

// 로그인 상태에 따른 화면 관리
async function checkLoginStatus() {
    const { data, error } = await supabaseClient.auth.getUser();

    const authSection = document.getElementById("authSection");
    const mainContent = document.getElementById("mainContent");
    const logoutButton = document.getElementById("logoutButton");

    if (error || !data.user) {
        authSection.style.display = "block";
        mainContent.style.display = "block";
        logoutButton.style.display = "none";

        console.log("로그인되지 않은 상태입니다.");
        return;
    }

    authSection.style.display = "none";
    mainContent.style.display = "block";
    logoutButton.style.display = "inline-block";

    console.log("현재 로그인된 사용자:", data.user.email);
}

// 최근 메모 목록 표시하기 (최신순 최대 3개)
function renderRecentMemos() {
    const recentMemoList = document.getElementById("recentMemoList");
    if (!recentMemoList) return;

    recentMemoList.innerHTML = "";

    // 작성된 메모가 없는 경우
    if (memos.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.textContent = "아직 작성된 최근 메모가 없습니다.";
        recentMemoList.appendChild(emptyMessage);
        return;
    }

    // 가장 최근에 등록한 순서대로 최대 3개 가져오기
    const recentMemos = memos.slice(-3).reverse();

    recentMemos.forEach(function(memo) {
        const card = document.createElement("div");
        card.classList.add("memo-card");

        const category = document.createElement("span");
        category.textContent = memo.category;
        category.classList.add("category");

        const title = document.createElement("h3");
        title.textContent = memo.title;

        const content = document.createElement("p");
        content.textContent = memo.content;

        const date = document.createElement("small");
        date.textContent = memo.date.replaceAll("-", ".") + " · " + memo.subject;

        card.appendChild(category);
        card.appendChild(title);
        card.appendChild(content);
        card.appendChild(date);

        recentMemoList.appendChild(card);
    });
}

// 초기 화면 렌더링 및 로그인 상태 확인
renderSubjectMemos();
renderRecentMemos();
checkLoginStatus();

// Supabase 실제 통신 테스트
async function testSupabaseConnection() {
    const { data, error } = await supabaseClient
        .from("memos")
        .select("id")
        .limit(1);

    if (error) {
        console.log("Supabase 요청 결과:", error);
    } else {
        console.log("Supabase 데이터베이스 통신 성공!");
        console.log("조회된 데이터:", data);
    }
}

testSupabaseConnection();