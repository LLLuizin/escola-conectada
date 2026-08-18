const supabaseClient = window.supabase.createClient(
  window.SUPABASE_URL,
  window.SUPABASE_PUBLISHABLE_KEY
);

const studentName = document.getElementById("studentName");
const studentEmail = document.getElementById("studentEmail");
const coursesContainer = document.getElementById("coursesContainer");

const courseCount = document.getElementById("courseCount");
const averageProgress = document.getElementById("averageProgress");

const logoutBtn = document.getElementById("logoutBtn");


async function initStudentArea() {

  const {
    data: {
      session
    },
    error
  } = await supabaseClient.auth.getSession();


  if (error) {

    console.error(error);

    window.location.href = "index.html";

    return;
  }


  // Usuário não está logado
  if (!session) {

    window.location.href = "index.html";

    return;
  }


  const user = session.user;


  // E-mail
  studentEmail.textContent = user.email;


  // Nome
  const name =
    user.user_metadata?.full_name ||
    user.email.split("@")[0];


  studentName.textContent = name;


  // Buscar cursos
  await loadCourses(user.id);

}


async function loadCourses(userId) {

  const {
    data,
    error
  } = await supabaseClient
    .from("matriculas")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", {
      ascending: false
    });


  if (error) {

    console.error(error);

    coursesContainer.innerHTML = `
      <div class="empty-card">
        <strong>Não foi possível carregar seus cursos.</strong>
        <p>
          Verifique a conexão com o banco de dados.
        </p>
      </div>
    `;

    return;
  }


  const courses = data || [];

window.currentCourses = courses;
  courseCount.textContent = courses.length;


  if (courses.length === 0) {

    averageProgress.textContent = "0%";

    coursesContainer.innerHTML = `
      <div class="empty-card">

        <div class="empty-icon">
          +
        </div>

        <h3>
          Você ainda não está matriculado
        </h3>

        <p>
          Explore nossos cursos e comece sua formação tecnológica.
        </p>

        <a
          href="index.html#cursos"
          class="btn primary"
        >
          Explorar cursos
        </a>

      </div>
    `;

    return;
  }


  const totalProgress = courses.reduce(
    (total, course) =>
      total + Number(course.progresso || 0),
    0
  );


  const average =
    Math.round(totalProgress / courses.length);


  averageProgress.textContent = `${average}%`;


  coursesContainer.innerHTML = "";


  courses.forEach(course => {

    const progress =
      Math.min(
        100,
        Math.max(
          0,
          Number(course.progresso || 0)
        )
      );


    const card = document.createElement("article");

    card.className = "student-course";


    card.innerHTML = `

      <div class="student-course-top">

        <div class="course-symbol">
          ${getCourseIcon(course.curso)}
        </div>

        <span class="course-status">
          ${course.status || "Ativo"}
        </span>

      </div>


      <div class="student-course-body">

        <div class="course-category">
          FORMAÇÃO TECNOLÓGICA
        </div>

        <h3>
          ${escapeHTML(course.curso)}
        </h3>


        <div class="course-info">

          <div>

            <span>PROFESSOR</span>

            <strong>
              ${escapeHTML(course.professor || "Luan Winck")}
            </strong>

          </div>


          <div>

            <span>MODALIDADE</span>

            <strong>
              ${escapeHTML(course.modalidade || "Presencial")}
            </strong>

          </div>

        </div>


        <div class="progress-header">

          <span>Progresso</span>

          <strong>
            ${progress}%
          </strong>

        </div>


        <div class="progress-bar">

          <div
            class="progress-value"
            style="width:${progress}%"
          ></div>

        </div>


        <button
          class="btn primary course-access"
          data-course-id="${course.id}"
        >
          Acessar curso →
        </button>

      </div>

    `;


    coursesContainer.appendChild(card);

  });


  document.querySelectorAll(".course-access")
    .forEach(button => {

      button.addEventListener("click", () => {

        const id = button.dataset.courseId;

        openCourse(id);

      });

    });

}


const coursePlaylists = {

  "Desenvolvimento Web":
    "https://www.youtube.com/watch?v=-6BDJf6mM9g",

  "Inteligência Artificial":
    "https://www.youtube.com/playlist?list=PLhcIX3jTiiejoWIp6hCDUjDSU5QxdVMdU",

  "Cibersegurança":
    "https://www.youtube.com/results?search_query=curso+cibersegurança+português",

  "Data Analytics":
    "https://www.youtube.com/playlist?list=PLEiEAq2VkUUIEQ7ENKU5Gv0HpRDtOphC6",

  "Robótica":
    "https://www.youtube.com/playlist?list=PLQQvsgBoKfYQtDnXBVJ1gtmMB_zmXRNKC",

  "UI/UX Design":
    "https://www.youtube.com/results?search_query=curso+UI+UX+design+português"

};


function openCourse(id) {

  const course = window.currentCourses?.find(
    item => String(item.id) === String(id)
  );

  if (!course) {

    alert("Não foi possível identificar este curso.");

    return;

  }


  const playlist = coursePlaylists[course.curso];


  if (!playlist) {

    alert(
      "Este plano ainda não possui uma área de aulas associada."
    );

    return;

  }


  window.open(
    playlist,
    "_blank",
    "noopener,noreferrer"
  );

}


function getCourseIcon(course) {

  const icons = {

    "Desenvolvimento Web": "⌘",

    "Inteligência Artificial": "AI",

    "Cibersegurança": "◇",

    "Data Analytics": "▦",

    "Robótica": "◉",

    "UI/UX Design": "✦",

    "Plano Essencial": "E",

    "Plano Pro": "P",

    "Plano Master": "M"

  };


  return icons[course] || "EC";

}


function escapeHTML(value) {

  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

}


logoutBtn.addEventListener(
  "click",
  async () => {

    const {
      error
    } = await supabaseClient.auth.signOut();


    if (error) {

      console.error(error);

      return;
    }


    window.location.href = "index.html";

  }
);


initStudentArea();