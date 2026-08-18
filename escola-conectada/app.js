const modal = document.getElementById("authModal");

const form = document.getElementById("authForm");

const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");

const authSubmit = document.getElementById("authSubmit");

const nameField = document.getElementById("nameField");

const message = document.getElementById("authMessage");

const toast = document.getElementById("toast");


let mode = "login";


let supabaseClient = null;


if (
  window.SUPABASE_URL?.startsWith("http") &&
  window.SUPABASE_PUBLISHABLE_KEY?.length > 20
) {

  supabaseClient = window.supabase.createClient(
    window.SUPABASE_URL,
    window.SUPABASE_PUBLISHABLE_KEY
  );

}


function openAuth(nextMode = "login") {

  mode = nextMode;

  message.textContent = "";

  message.style.color = "";

  form.reset();

  updateAuthUI();

  modal.classList.remove("hidden");

}


function closeAuth() {

  modal.classList.add("hidden");

}


function updateAuthUI() {

  const signup = mode === "signup";


  authTitle.textContent =
    signup
      ? "Criar sua conta"
      : "Entrar na plataforma";


  authSubtitle.textContent =
    signup
      ? "Crie seu acesso à Escola Conectada."
      : "Acesse sua conta para continuar.";


  authSubmit.textContent =
    signup
      ? "Criar conta"
      : "Entrar";


  nameField.style.display =
    signup
      ? "block"
      : "none";


  document.getElementById(
    "password"
  ).autocomplete =
    signup
      ? "new-password"
      : "current-password";


  const switchElement =
    document.getElementById("switchMode");


  if (switchElement) {

    switchElement.onclick = () =>
      openAuth(
        signup
          ? "login"
          : "signup"
      );

  }

}


document.getElementById(
  "openLogin"
).onclick = () =>
  openAuth("login");


document.getElementById(
  "heroLogin"
).onclick = () =>
  openAuth("login");


document.getElementById(
  "openSignup"
).onclick = () =>
  openAuth("signup");


document.getElementById(
  "ctaSignup"
).onclick = () =>
  openAuth("signup");


document.getElementById(
  "closeModal"
).onclick = closeAuth;


modal.addEventListener(
  "click",
  e => {

    if (e.target === modal) {

      closeAuth();

    }

  }
);


/* ============================================================
   MATRÍCULA
   ============================================================ */

document
  .querySelectorAll(".enroll")
  .forEach(button => {

    button.addEventListener(
      "click",
      async () => {

        const course =
          button.dataset.course;


        if (!supabaseClient) {

          openAuth("signup");

          message.textContent =
            "Configure o Supabase para ativar as matrículas.";

          return;

        }


        const {
          data: {
            session
          }
        } =
          await supabaseClient
            .auth
            .getSession();


        if (!session) {

          openAuth("signup");

          return;

        }


        await enrollCourse(
          session.user.id,
          course
        );

      }
    );

  });


async function enrollCourse(
  userId,
  course
) {

  try {

    /*
     * Verifica se o aluno
     * já está matriculado.
     */

    const {
      data: existing,
      error: checkError
    } =
      await supabaseClient
        .from("matriculas")
        .select("id")
        .eq("user_id", userId)
        .eq("curso", course)
        .maybeSingle();


    if (checkError) {

      throw checkError;

    }


    if (existing) {

      showToast(
        "Você já está matriculado neste curso."
      );

      setTimeout(() => {

        window.location.href =
          "aluno.html";

      }, 1000);

      return;

    }


    /*
     * Cria a matrícula.
     */

    const {
      error
    } =
      await supabaseClient
        .from("matriculas")
        .insert({

          user_id: userId,

          curso: course,

          modalidade: "Presencial",

          professor: "Luan Winck",

          progresso: 0,

          status: "Ativo"

        });


    if (error) {

      throw error;

    }


    showToast(
      `${course} matriculado com sucesso.`
    );


    setTimeout(() => {

      window.location.href =
        "aluno.html";

    }, 1200);


  } catch (error) {

    console.error(error);

    showToast(
      "Não foi possível realizar a matrícula."
    );

  }

}


/* ============================================================
   LOGIN / CADASTRO
   ============================================================ */

form.addEventListener(
  "submit",
  async e => {

    e.preventDefault();

    message.textContent = "";

    message.style.color = "";


    if (!supabaseClient) {

      message.textContent =
        "O Supabase ainda não foi configurado.";

      return;

    }


    const email =
      document
        .getElementById("email")
        .value
        .trim();


    const password =
      document
        .getElementById("password")
        .value;


    const name =
      document
        .getElementById("name")
        .value
        .trim();


    authSubmit.disabled = true;

    authSubmit.textContent =
      "Processando...";


    try {

      /* CADASTRO */

      if (mode === "signup") {

        const {
          data,
          error
        } =
          await supabaseClient
            .auth
            .signUp({

              email,

              password,

              options: {

                data: {

                  full_name: name

                }

              }

            });


        if (error) {

          throw error;

        }


        if (data.session) {

          showToast(
            "Conta criada com sucesso."
          );

          closeAuth();


        } else {

          message.style.color =
            "#6fb8ff";

          message.textContent =
            "Conta criada. Verifique seu e-mail para confirmar o cadastro.";

        }


      }

      /* LOGIN */

      else {

        const {
          data,
          error
        } =
          await supabaseClient
            .auth
            .signInWithPassword({

              email,

              password

            });


        if (error) {

          throw error;

        }


        showToast(
          "Login realizado com sucesso."
        );


        closeAuth();


        setTimeout(() => {

          window.location.href =
            "aluno.html";

        }, 500);

      }


    } catch (error) {

      message.style.color =
        "#ff8f8f";


      message.textContent =
        traduzErro(error.message);

    }


    finally {

      authSubmit.disabled = false;

      updateAuthUI();

    }

  }
);


/* ============================================================
   LOGIN NO HEADER
   ============================================================ */

async function updateHeader() {

  if (!supabaseClient) {

    return;

  }


  const {
    data: {
      session
    }
  } =
    await supabaseClient
      .auth
      .getSession();


  const loginButton =
    document.getElementById(
      "openLogin"
    );


  if (!loginButton) {

    return;

  }


  if (session) {

    loginButton.textContent =
      "Área do aluno";


    loginButton.onclick = () => {

      window.location.href =
        "aluno.html";

    };

  }

}


updateHeader();


if (supabaseClient) {

  supabaseClient
    .auth
    .onAuthStateChange(
      () => {

        updateHeader();

      }
    );

}


/* ============================================================
   UTILIDADES
   ============================================================ */

function traduzErro(text) {

  const t =
    (text || "").toLowerCase();


  if (
    t.includes(
      "invalid login credentials"
    )
  ) {

    return "E-mail ou senha incorretos.";

  }


  if (
    t.includes(
      "user already registered"
    )
  ) {

    return "Este e-mail já possui uma conta.";

  }


  if (
    t.includes(
      "password should be at least"
    )
  ) {

    return "A senha precisa ter pelo menos 8 caracteres.";

  }


  if (
    t.includes(
      "email not confirmed"
    )
  ) {

    return "Confirme seu e-mail antes de entrar.";

  }


  return (
    text ||
    "Não foi possível concluir a operação."
  );

}


function showToast(text) {

  toast.textContent = text;

  toast.classList.add("show");


  setTimeout(
    () => {

      toast.classList.remove(
        "show"
      );

    },
    3500
  );

}