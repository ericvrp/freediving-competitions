// "use client";

const DisplayTestPage = ({
  params,
}: {
  params: { "encoded-content": string };
}) => {
  const content = JSON.parse(decodeURIComponent(params["encoded-content"]));

  return <pre>{JSON.stringify(content, null, 2)}</pre>;
};

export default DisplayTestPage;
