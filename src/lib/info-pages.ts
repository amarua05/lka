/** About, returns and privacy in each language, as [heading, text] pairs. Keep the three languages saying the same thing. */
type Page = { title: string; sections: [string, string][] };
export type InfoSlug = "about" | "returns" | "privacy";

export const isInfoPage = (slug: string): slug is InfoSlug => ["about", "returns", "privacy"].includes(slug);

export const INFO: Record<"en" | "mk" | "sq", Record<InfoSlug, Page>> = {
  en: {
    about: {
      title: "Who we are",
      sections: [
        ["", "Lost Kits Archive is a small shop for rare football shirts from different eras, clubs and countries, including shirts that players wore in matches."],
        ["One of each", "Every shirt is a single piece. The photos show the exact shirt you will receive."],
        ["Looking for something?", "If you are after a certain shirt, or want to know more about one of ours, write to us."],
      ],
    },
    returns: {
      title: "Returns",
      sections: [
        ["14 days to change your mind", "You can return a shirt within 14 days of collecting it, without giving a reason. Write to us first with your order number."],
        ["Sending it back", "Send the shirt within 14 days of writing to us, in the condition you received it. You pay the return postage and are responsible for the parcel until it reaches us, so use a service with tracking."],
        ["Your refund", "Once the shirt is back, we refund its price and the standard delivery cost within 14 days, by bank transfer."],
        ["If something is wrong", "If the shirt is not as described or arrives damaged, tell us and send photos. In that case we pay for the return."],
      ],
    },
    privacy: {
      title: "Privacy",
      sections: [
        ["What we collect", "When you order, we ask for your name, email, phone number and delivery address. We use them to confirm, deliver and support your order, and for nothing else."],
        ["Who sees it", "We share your name, address and phone number with the post office that delivers the parcel. The companies that run our website, database and email store the data for us. We never sell it and send no advertising."],
        ["How long we keep it", "We keep orders for as long as we need them for returns, bookkeeping and the law. Your internet address is stored for about a day to stop abuse of the order form."],
        ["In your browser", "The shop remembers your cart, currency and language in your browser. While you are ordering, it also remembers your email there so you can continue. We use no advertising or tracking cookies."],
        ["Your rights", "You can ask us for a copy of your data, or to correct or delete it. Write to us and we will answer within a month."],
        ["Who is responsible", "Lost Kits Archive is run by Erjon Sokoli, Doganaj, 70520, Kosovo. Contact us here:"],
      ],
    },
  },
  mk: {
    about: {
      title: "Кои сме ние",
      sections: [
        ["", "Lost Kits Archive е мала продавница за ретки фудбалски дресови од различни епохи, клубови и држави, вклучувајќи и дресови што играчите ги носеле на натпревари."],
        ["Од секој само еден", "Секој дрес е единствен примерок. На фотографиите е токму дресот што ќе го добиете."],
        ["Барате нешто?", "Ако барате одреден дрес или сакате да дознаете повеќе за некој од нашите, пишете ни."],
      ],
    },
    returns: {
      title: "Враќање",
      sections: [
        ["14 дена да се премислите", "Дресот можете да го вратите во рок од 14 дена откако сте го подигнале, без да наведете причина. Прво пишете ни со бројот на нарачката."],
        ["Испраќање назад", "Испратете го дресот во рок од 14 дена откако сте ни пишале, во состојбата во која сте го добиле. Вие ја плаќате поштарината за враќање и одговарате за пратката додека не стигне до нас, па користете услуга со следење."],
        ["Враќање на парите", "Кога дресот ќе стигне, во рок од 14 дена ви ги враќаме неговата цена и стандардната достава, со банкарски трансфер."],
        ["Ако нешто не е во ред", "Ако дресот не одговара на описот или пристигне оштетен, јавете ни и испратете фотографии. Во тој случај ние го плаќаме враќањето."],
      ],
    },
    privacy: {
      title: "Приватност",
      sections: [
        ["Што собираме", "Кога нарачувате, ги бараме вашето име, е-пошта, телефон и адреса за достава. Ги користиме за да ја потврдиме и доставиме нарачката и да ви помогнеме околу неа, и за ништо друго."],
        ["Кој ги гледа", "Вашето име, адреса и телефон ги споделуваме со поштата што ја доставува пратката. Компаниите преку кои работат нашата страница, базата на податоци и е-поштата ги чуваат податоците за нас. Никогаш не ги продаваме и не праќаме реклами."],
        ["Колку долго ги чуваме", "Нарачките ги чуваме колку што е потребно за враќања, сметководство и според законот. Вашата интернет адреса се чува околу еден ден за да се спречи злоупотреба на формата за нарачка."],
        ["Во вашиот прелистувач", "Продавницата ги памети кошничката, валутата и јазикот во вашиот прелистувач. Додека нарачувате, таму ја памети и вашата е-пошта за да можете да продолжите. Не користиме колачиња за рекламирање или следење."],
        ["Вашите права", "Можете да побарате копија од вашите податоци или да ги исправиме или избришеме. Пишете ни и ќе одговориме во рок од еден месец."],
        ["Кој е одговорен", "Lost Kits Archive ја води Erjon Sokoli, Doganaj, 70520, Косово. Контактирајте нè тука:"],
      ],
    },
  },
  sq: {
    about: {
      title: "Kush jemi",
      sections: [
        ["", "Lost Kits Archive është një dyqan i vogël për fanella të rralla futbolli nga epoka, klube dhe vende të ndryshme, përfshirë fanella që lojtarët i kanë veshur në ndeshje."],
        ["Nga secila vetëm një", "Çdo fanellë është një copë e vetme. Fotot tregojnë pikërisht fanellën që do të merrni."],
        ["Po kërkoni diçka?", "Nëse kërkoni një fanellë të caktuar ose doni të dini më shumë për një nga tonat, na shkruani."],
      ],
    },
    returns: {
      title: "Kthimet",
      sections: [
        ["14 ditë për të ndërruar mendje", "Mund ta ktheni fanellën brenda 14 ditëve pasi ta keni marrë, pa dhënë arsye. Na shkruani më parë me numrin e porosisë."],
        ["Dërgimi mbrapsht", "Dërgojeni fanellën brenda 14 ditëve pasi të na keni shkruar, në gjendjen që e keni marrë. Ju paguani postën e kthimit dhe mbani përgjegjësi për pakon derisa të mbërrijë te ne, ndaj përdorni një shërbim me gjurmim."],
        ["Rimbursimi", "Pasi fanella të mbërrijë, brenda 14 ditëve ju kthejmë çmimin e saj dhe koston standarde të dërgesës, me transfertë bankare."],
        ["Nëse diçka nuk është në rregull", "Nëse fanella nuk është si në përshkrim ose mbërrin e dëmtuar, na njoftoni dhe dërgoni foto. Në këtë rast kthimin e paguajmë ne."],
      ],
    },
    privacy: {
      title: "Privatësia",
      sections: [
        ["Çfarë mbledhim", "Kur porosisni, ju kërkojmë emrin, emailin, numrin e telefonit dhe adresën e dërgesës. I përdorim për ta konfirmuar dhe dërguar porosinë dhe për t'ju ndihmuar me të, dhe për asgjë tjetër."],
        ["Kush i sheh", "Emrin, adresën dhe telefonin tuaj i ndajmë me postën që dërgon pakon. Kompanitë që mbajnë në punë faqen, bazën e të dhënave dhe emailin tonë i ruajnë të dhënat për ne. Nuk i shesim kurrë dhe nuk dërgojmë reklama."],
        ["Sa gjatë i ruajmë", "Porositë i ruajmë për aq kohë sa duhen për kthimet, kontabilitetin dhe ligjin. Adresa juaj e internetit ruhet rreth një ditë për të penguar abuzimin me formularin e porosisë."],
        ["Në shfletuesin tuaj", "Dyqani e mban mend shportën, monedhën dhe gjuhën në shfletuesin tuaj. Ndërsa porosisni, aty mban mend edhe emailin tuaj që të mund të vazhdoni. Nuk përdorim cookie për reklama ose gjurmim."],
        ["Të drejtat tuaja", "Mund të na kërkoni një kopje të të dhënave tuaja, ose t'i korrigjojmë apo t'i fshijmë. Na shkruani dhe do t'ju përgjigjemi brenda një muaji."],
        ["Kush është përgjegjës", "Lost Kits Archive drejtohet nga Erjon Sokoli, Doganaj, 70520, Kosovë. Na kontaktoni këtu:"],
      ],
    },
  },
};
