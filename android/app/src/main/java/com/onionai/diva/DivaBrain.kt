package com.onionai.diva

import java.text.DateFormat
import java.util.Date

object DivaBrain {
    fun reply(user: String): String {
        val q = user.lowercase().removePrefix("diva").trim(',', ' ', '.')
        return when {
            q.isEmpty() -> "I'm here."
            "hello" in q || q == "hi" || "hey" in q -> "Online. How can I help?"
            "time" in q -> "It is ${DateFormat.getTimeInstance().format(Date())}."
            "date" in q || "day" in q -> "Today is ${DateFormat.getDateInstance(DateFormat.FULL).format(Date())}."
            "who are you" in q || "your name" in q ->
                "I am Diva, your on-device companion. I stay inside the sandbox you granted."
            "access" in q || "root" in q || "itel" in q || "android" in q ->
                "I cannot take complete control of this phone. Grant permissions in-app, then whitelist battery and autostart in HiOS. Root and hidden access are not part of Diva."
            "help" in q ->
                "Ask time or date, tap Grant permissions for mic and contacts, then Listen. For background life on Itel A58 Lite: Settings → Battery unrestricted, Autostart on."
            else -> "Noted: $user. Wire an API key later if you want a larger model. I will not leave this app's sandbox."
        }
    }
}
