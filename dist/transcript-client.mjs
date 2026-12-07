/** Optional same-origin offline-server transport; static browser jobs never create a client. */
export function createTranscriptClient({fetch: send = globalThis.fetch} = {}) {
  async function request(id, action, {method = "GET",data,signal} = {}) {
    if (id != null && (typeof id !== "string" || !/^[A-Za-z0-9_-]{1,128}$/u.test(id))) {
      throw new TypeError("전사 작업 ID를 확인해 주세요.");
    }
    const path = `/api/transcripts${id ? `/${id}` : ""}${action ? `/${action}` : ""}`;
    const response = await send(path,{method,signal,credentials:"same-origin",
      ...(data === undefined ? {} : {headers:{"Content-Type":"application/json"},body:JSON.stringify(data)})});
    const body = await response.json().catch(() => null);
    if (!response.ok || !body || typeof body !== "object") {
      const error = new Error(response.status === 409 ? "다른 곳에서 전사를 수정했어요. 현재 문구와 비교해 주세요."
        : "전사 서버 요청을 처리하지 못했어요.");
      error.status = response.status;
      if (response.status === 409 && Number.isSafeInteger(body?.transcriptRevision)) error.latestRevision = body.transcriptRevision;
      throw error;
    }
    return body;
  }

  return {
    create: (data,signal) => request(null,null,{method:"POST",data,signal}),
    load: (id,signal) => request(id,null,{signal}),
    retry: (id,data,signal) => request(id,"retry",{method:"POST",data,signal}),
    edit: (id,data,signal) => request(id,null,{method:"PATCH",data,signal}),
    align: (id,data,signal) => request(id,"align",{method:"POST",data,signal}),
  };
}
