


const SUPABASE_URL = "https://pwdqnctkbbmczsctcprd.supabase.co";
const SUPABASE_KEY = "sb_publishable_fIOAUS9BaNejOHY2ck3-pQ_t4J3LA0S";



const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

async function submitDurood() {
    const name = document.getElementById("name").value.trim();
    const count = Number(document.getElementById("count").value);
    const message = document.getElementById("message");

    if (!count || count < 1) {
        message.textContent = "કૃપા કરીને દુરુદની સંખ્યા લખો.";
        return;
    }

    message.textContent = "નોંધણી થઈ રહી છે...";

    const result = await supabaseClient
        .from("durood_submissions")
        .insert({
            name: name || null,
            count: count
        });

    if (result.error) {
        console.error("CODE:", result.error.code);
        console.error("MESSAGE:", result.error.message);
        console.error("DETAILS:", result.error.details);
        console.error("HINT:", result.error.hint);
        message.textContent = "કંઈક સમસ્યા આવી છે. ફરી પ્રયાસ કરો.";
        return;
    }

    message.textContent =
        "અલ્હમ્દુલિલ્લાહ! તમારો દુરુદ સફળતાપૂર્વક નોંધાઈ ગયો. 🤲";

    document.getElementById("name").value = "";
    document.getElementById("count").value = "";

    
}
async function loadTotalCount() {
    const { data, error } = await supabaseClient
        .from("durood_submissions")
        .select("count");

    if (error) {
        console.error("COUNT ERROR:", error);
        return;
    }

    let total = 0;

    for (const row of data) {
        total += Number(row.count);
    }

    document.getElementById("totalCount").textContent =
        total.toLocaleString("en-IN");
}

loadTotalCount();
supabaseClient
    .channel("durood-live-count")
    .on(
        "postgres_changes",
        {
            event: "*",
            schema: "public",
            table: "durood_submissions"
        },
        function () {
            loadTotalCount();
        }
    )
    .subscribe();
    supabaseClient
    .channel("durood-live")
    .on(
        "postgres_changes",
        {
            event: "INSERT",
            schema: "public",
            table: "durood_submissions"
        },
        function (payload) {
            console.log("NEW DUROOD:", payload);
            loadTotalCount();
        }
    )
    .subscribe(function (status) {
        console.log("REALTIME STATUS:", status);
    });
