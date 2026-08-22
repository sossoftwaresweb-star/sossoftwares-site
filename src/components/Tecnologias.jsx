import Image from "next/image";

export default function Tecnologias() {
  const techs = [
    "/tecnologias/html.png",
    "/tecnologias/css2.png",
    "/tecnologias/javascript.png",
    "/tecnologias/react.png",
    "/tecnologias/tailwind.png",
    "/tecnologias/bootstrap.png",
    "/tecnologias/react-native.png",
    "/tecnologias/Next2.png",
    "/tecnologias/node.png",
    "/tecnologias/express.png",
    "/tecnologias/banco-de-dados.png",
  ];

  return (
    <div className="overflow-hidden w-full py-1 md:py-4 bg-sky-100 mb-5">
      <div className="flex gap-10 animate-slide whitespace-nowrap">
        {[...techs, ...techs].map((img, index) => (
          <Image
            key={index}
            src={img}
            alt="Tecnologia"
            width={48}
            height={48}
            className="h-12 w-auto object-contain opacity-80 hover:opacity-100 transition flex shrink-0"
          />
        ))}
      </div>
    </div>
  );
}