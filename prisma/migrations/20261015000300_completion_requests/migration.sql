-- School completion handoff: schools request, administrators finalize.
CREATE TABLE "CompletionRequest" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "requesterId" TEXT NOT NULL,
    "evidence" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'REQUESTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CompletionRequest_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "CompletionRequest_eventId_key" ON "CompletionRequest"("eventId");
ALTER TABLE "CompletionRequest" ADD CONSTRAINT "CompletionRequest_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CompletionRequest" ADD CONSTRAINT "CompletionRequest_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
