const SUPABASE_URL = "https://pwdqnctkbbmczsctcprd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_fIOAUS9BaNejOHY2ck3-pQ_t4J3LA0S";

const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);


/* =====================================
   ADMIN LOGIN
===================================== */

async function adminLogin() {

    const email =
        document.getElementById("adminEmail").value.trim();

    const password =
        document.getElementById("adminPassword").value;

    const message =
        document.getElementById("loginMessage");

    if (!email || !password) {
        message.textContent =
            "Email અને Password નાખો.";

        message.style.color = "red";
        return;
    }

    message.textContent =
        "Login થઈ રહ્યું છે...";

    message.style.color = "#a17b24";


    const { data, error } =
        await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });


    if (error) {

        console.error(error);

        message.textContent =
            "Email અથવા Password ખોટો છે.";

        message.style.color = "red";

        return;
    }


    message.textContent =
        "Login સફળ થયું!";

    message.style.color = "green";


    setTimeout(() => {

        window.location.href =
            "dashboard.html";

    }, 700);
}


/* =====================================
   CHECK ADMIN LOGIN
===================================== */

async function checkAdminLogin() {

    const { data } =
        await supabaseClient.auth.getSession();


    if (!data.session) {

        window.location.href =
            "admin.html";

        return false;
    }

    return true;
}


/* =====================================
   LOAD DASHBOARD
===================================== */

async function loadDashboard() {

    const loggedIn =
        await checkAdminLogin();

    if (!loggedIn) return;


    const { data, error } =
        await supabaseClient
            .from("durood_submissions")
            .select("id, name, count, created_at")
            .order("created_at", {
                ascending: false
            });


    if (error) {

        console.error("Dashboard Error:", error);

        return;
    }


    /* Total submissions */

    const totalSubmissions =
        data.length;


    document.getElementById(
        "totalSubmissions"
    ).textContent =
        totalSubmissions.toLocaleString("en-IN");


    /* Total durood */

    const totalDurood =
        data.reduce(
            (total, item) =>
                total + Number(item.count || 0),
            0
        );


    document.getElementById(
        "totalDurood"
    ).textContent =
        totalDurood.toLocaleString("en-IN");


    /* Table */

    const table =
        document.getElementById(
            "submissionTable"
        );


    if (!data.length) {

        table.innerHTML = `
            <tr>
                <td colspan="3" class="empty">
                    હજુ કોઈ submission નથી.
                </td>
            </tr>
        `;

        return;
    }


    table.innerHTML = data.map(item => {

        const date =
            new Date(item.created_at)
                .toLocaleString("gu-IN", {
                    dateStyle: "medium",
                    timeStyle: "short"
                });


        return `
            <tr>
                <td>${escapeHTML(item.name || "-")}</td>

                <td>
                    ${Number(item.count || 0)
                        .toLocaleString("en-IN")}
                </td>

                <td>${date}</td>
            </tr>
        `;

    }).join("");
}


/* =====================================
   SAFE TEXT
===================================== */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


/* =====================================
   LOGOUT
===================================== */

async function adminLogout() {

    await supabaseClient.auth.signOut();

    window.location.href =
        "admin.html";
}


/* =====================================
   START DASHBOARD
===================================== */

if (
    window.location.pathname.endsWith(
        "dashboard.html"
    )
) {

    loadDashboard();
}