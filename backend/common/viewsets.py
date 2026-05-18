from rest_framework import viewsets


class ServiceBackedModelViewSet(viewsets.ModelViewSet):
    """ModelViewSet that delegates persistence to service methods."""

    create_service = None
    update_service = None
    destroy_service = None

    def perform_create(self, serializer):
        if self.create_service is None:
            serializer.save()
            return
        serializer.instance = self.create_service(serializer.validated_data)

    def perform_update(self, serializer):
        if self.update_service is None:
            serializer.save()
            return
        serializer.instance = self.update_service(serializer.instance, serializer.validated_data)

    def perform_destroy(self, instance):
        if self.destroy_service is None:
            instance.delete()
            return
        self.destroy_service(instance)
