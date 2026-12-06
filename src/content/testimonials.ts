/**
 * Client reviews exactly as published on the agent's testimonials page
 * (majorestate.com/testimonials.html, headed "Google reviews"), retrieved
 * 6 December 2026. Wording and names are unchanged; do not edit or add to them.
 */
export interface Testimonial {
  name: string;
  quote: string;
}

export const testimonials: Testimonial[] = [
  {
    name: "Robert Walker",
    quote:
      "Excellent service and knowledgeable advice provided to me as a first time buyer. Major Estates were always on hand to answer any questions or queries that I had, in fast and efficient manner. I would thoroughly recommend them to anyone looking to take out a mortgage.",
  },
  {
    name: "Nikeil Desai",
    quote:
      "When I struggled to get a mortgage from the bank, Major helped me with absolutely no hassle. It was also an incredibly fast service. Thank you Mehul, Major is now my go to company for lettings and mortgages. I could not recommend them enough.",
  },
  {
    name: "John Moriarty",
    quote:
      "I approached Major Estate in Wealdstone after a friend recommended them to me. I needed information regarding purchasing buy to let properties. Both Mehul and Dinesh in Major Estate helped me enormously by giving me excellent advice and also by arranging all my mortgages. Previously I had always believed that it was better to approach high street banks and building societies. How very wrong I was!! The result was that not only did I purchase the properties but Major’s managed the letting side. One thing I liked in particular was the time and trouble that they took in explaining all the processes and procedures required to a novice like me. The advice I received was invaluable. Their customer service is excellent and I would not have any reservations in recommending this company. They are certainly experts in their field!!!",
  },
  {
    name: "Anna Moriarty",
    quote:
      "We have used Majors during the last few years, both for securing mortgage deals and for securing tenants for our properties. During this time the staff at Majors have been caring, professional and have gone the extra mile. We would recommend Majors Estate Agents without hesitation.",
  },
  {
    name: "Hiten Rabadia",
    quote:
      "I recently purchased a new build flat as an investment with my wife and came across Major Estates on the high street just around the corner from my new flat. I popped into their shop and explained I needed a mortgage offer within 28 days as these were the conditions of my contract. Major Estates conducted the approval of my mortgage in just 3 weeks. They provided a professional service and kept us updated every step of the way. Dinesh is the main mortgage advisor at Major Estates and he has many years of experience so soon after visiting them we knew we were in good hands. As we were happy with the mortgage service they provided we decided to market the flat for Rental with them along with 2 other agents. Major Estates had booked many viewings and had obtained many rental offers from prospective tenants far earlier than the other agents. In the end Major Estates were able to find a professional tenant who is paying a little above what the local market rent is. The letting is headed up by an experienced member of staff named Sandip. He orchestrated the whole letting process perfectly and made sure everything was documented and no stone was left unturned. All in all we enjoyed the service and will use them again. Since our good experience I have recommended Majors Estates to a friend and a cousin and so far I’m only hearing good things.",
  },
  {
    name: "Nikesh Popat",
    quote:
      "Professional, friendly and reliable - it was nice to speak to a person with personality. Major estates provided a straightforward and extremely efficient service, our Account Manager Mehul, completely facilitated us in finding the best mortgage deal around, whilst keeping us updated every step of the way. Once our move was complete we even had the pleasure of receiving a beautiful gift hamper from the team at Major Estates. A company which I would highly recommend.",
  },
  {
    name: "Robert Ciuraru",
    quote:
      "We found Mr Mehul Shonchhatra via a personal recommendation after having a very bad experience with our previous mortgage broker. We can't emphasis enough how happy we are with the team at Major Estates and the service Mehul has provided us. Very friendly and honest, took us in record time through the buying process sorting complicated matters like the right to let from our previous lender. Definitely worth trying them, very professional team, highly recommended.",
  },
  {
    name: "Balwant Singh",
    quote:
      "I rented property through major estate in the past and I just thought that I should write a quick review to thank Major Estate team. I would definitely recommend Major Estate Agency of Wealdstone! They are so kind, efficient and professional. The quality of the service was simply perfect. I want to thank again to Major Estate specially my agent Mr Sandip Tamakuwala and I highly recommend his services to anyone looking for properties through this office.",
  },
  {
    name: "Marius Juncu, Progressive",
    quote:
      "We wanted to say thank you for your services and advice! We appreciate your professionalism and how well our expectations were managed by yourself and your team. We were impressed by your prompt response to all our queries and concerns and look forward to working with you again!",
  },
  {
    name: "Emma Popat",
    quote:
      "I have used Major Estates for my property transactions on several occasions and have received excellent service every time. Dinesh and Mehul have always found me attractive mortgage products and will always have their clients' best interests at heart. I would not hesitate to recommend Major Estates to my family and friends.",
  },
  {
    name: "Ali",
    quote:
      "I have known Dinesh and Mehul in a professional manner for the past 5 years or so, they are extremely polite, friendly, professional and always get the job done. I have recommended them to friends and colleagues numerous times with regards to mortgage applications and they always gladly impress. Keep up the good work guys. Many thanks for all your hard work over the past few years thanks.",
  },
  {
    name: "Michiduta1100",
    quote:
      "I've been dealing with Major Estates for about 2 years and all I can say is that they, and especially Sandip, are what a estate agency should be: RELIABLE!",
  },
  {
    name: "Harmohan Puri",
    quote: "Very happy as a landlord, always helpful.",
  },
  {
    name: "Radu Urziceanu",
    quote: "Lovely people...",
  },
];

/** A selection of shorter reviews for the home page carousel. */
export const featuredTestimonials = ["Anna Moriarty", "Balwant Singh", "Robert Walker", "Emma Popat", "Michiduta1100", "Nikesh Popat"]
  .map((name) => testimonials.find((t) => t.name === name))
  .filter((t): t is Testimonial => Boolean(t));
